import Foundation
import HealthKit
import WatchKit

/// What the summary screen shows after Done.
struct WorkoutSummary {
  let title: String
  let seconds: Int
  let kcal: Int
  let avgHR: Int
  let verse: WatchVerse
  /// Grace Streak including this workout, when the phone sent it for this day.
  let streak: Int?
}

/// Runs one workout: the Apple Health session (live heart rate and calories, saved to Health at the
/// end) and the move-by-move flow (current move, rounds, rest and move timers).
/// The workout always runs and syncs to the phone, even if Health access is off.
final class WorkoutManager: NSObject, ObservableObject {
  @Published private(set) var workout: WatchWorkout?
  @Published private(set) var stepIndex = 0
  @Published private(set) var round = 1
  /// When the current rest ends (nil = not resting).
  @Published private(set) var restEnds: Date?
  /// When the current timed move ends (nil = no move timer running).
  @Published private(set) var moveEnds: Date?
  @Published private(set) var paused = false
  @Published private(set) var heartRate: Double = 0
  @Published private(set) var calories: Double = 0
  @Published private(set) var summary: WorkoutSummary?
  /// Ticks twice a second during a workout so clocks and timers redraw.
  @Published private(set) var now = Date()

  static let heartRateType = HKQuantityType.quantityType(forIdentifier: .heartRate)!
  static let energyType = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned)!

  private let store = HKHealthStore()
  private var session: HKWorkoutSession?
  private var builder: HKLiveWorkoutBuilder?
  private var saveToHealth = true
  private var day: WatchDay?
  private var streakAfter: Int?
  private var ticker: Timer?
  private var startDate = Date()
  private var pausedAt: Date?
  private var pausedTotal: TimeInterval = 0
  private var avgHeartRate: Double = 0
  private var lastBeep: Int?

  // MARK: The move-by-move flow

  var steps: [Step] { workout?.steps ?? [] }

  var current: Step? {
    steps.indices.contains(stepIndex) ? steps[stepIndex] : nil
  }

  var isLastStep: Bool {
    stepIndex >= steps.count - 1 && round >= (workout?.rounds ?? 1)
  }

  var canGoBack: Bool { stepIndex > 0 || round > 1 }

  /// Starts a rest on this move (the next set comes after it).
  func rest() {
    moveEnds = nil
    lastBeep = nil
    restEnds = Date().addingTimeInterval(TimeInterval(workout?.restSec ?? 45))
  }

  func addRest(_ seconds: Int) {
    restEnds = restEnds?.addingTimeInterval(TimeInterval(seconds))
  }

  func skipRest() {
    restEnds = nil
  }

  /// Counts down a timed move ("30 sec").
  func startMoveTimer() {
    guard let seconds = current.flatMap({ Amount.seconds($0.move.amount) }) else { return }
    restEnds = nil
    lastBeep = nil
    moveEnds = Date().addingTimeInterval(TimeInterval(seconds))
    buzz(.start)
  }

  func next() {
    moveEnds = nil
    restEnds = nil
    if stepIndex < steps.count - 1 {
      stepIndex += 1
    } else if round < (workout?.rounds ?? 1) {
      round += 1
      stepIndex = 0
    } else {
      return
    }
    if workout?.restBetweenMoves == true {
      rest()
    }
  }

  func back() {
    moveEnds = nil
    restEnds = nil
    if stepIndex > 0 {
      stepIndex -= 1
    } else if round > 1 {
      round -= 1
      stepIndex = max(0, steps.count - 1)
    }
  }

  // MARK: Clock

  func elapsed(at date: Date) -> Int {
    let pausedNow = pausedAt.map { date.timeIntervalSince($0) } ?? 0
    return max(0, Int(date.timeIntervalSince(startDate) - pausedTotal - pausedNow))
  }

  /// Whole seconds left until `ends` (frozen while paused), or nil if there's no timer.
  func remaining(until ends: Date?) -> Int? {
    guard let ends = ends else { return nil }
    return max(0, Int(ceil(ends.timeIntervalSince(pausedAt ?? now))))
  }

  // MARK: Start, pause, finish

  func start(_ day: WatchDay, streakAfter: Int?) {
    guard workout == nil else { return }
    self.day = day
    self.streakAfter = streakAfter
    workout = day.workout
    stepIndex = 0
    round = 1
    restEnds = nil
    moveEnds = nil
    paused = false
    heartRate = 0
    calories = 0
    avgHeartRate = 0
    summary = nil
    saveToHealth = true
    startDate = Date()
    pausedAt = nil
    pausedTotal = 0
    now = startDate
    startTicker()
    buzz(.start)
    startHealth(day.workout)
  }

  func togglePause() {
    if let pausedAt = pausedAt {
      // Resume: push the timers back by the time spent paused.
      let gap = Date().timeIntervalSince(pausedAt)
      pausedTotal += gap
      restEnds = restEnds?.addingTimeInterval(gap)
      moveEnds = moveEnds?.addingTimeInterval(gap)
      self.pausedAt = nil
      paused = false
      session?.resume()
    } else {
      pausedAt = Date()
      paused = true
      session?.pause()
    }
  }

  /// Done: saves to Apple Health, sends the workout to the phone and shows the summary.
  func finish(link: PhoneLink) {
    guard let workout = workout, let day = day else { return }
    let end = Date()
    let seconds = elapsed(at: end)
    let kcal = Int(calories.rounded())
    let avgHR = Int(avgHeartRate.rounded())
    link.send(
      FinishedWorkout(
        uid: UUID().uuidString,
        workoutId: workout.id,
        title: workout.title,
        start: ISOTime.string(startDate),
        end: ISOTime.string(end),
        kcal: kcal > 0 ? kcal : nil,
        avgHR: avgHR > 0 ? avgHR : nil
      ),
      day: day.date
    )
    summary = WorkoutSummary(
      title: workout.title, seconds: seconds, kcal: kcal, avgHR: avgHR, verse: day.verse, streak: streakAfter
    )
    stop(save: true)
    buzz(.success)
  }

  /// Ends without saving anything (started by mistake).
  func discard() {
    stop(save: false)
  }

  func closeSummary() {
    summary = nil
  }

  private func stop(save: Bool) {
    ticker?.invalidate()
    ticker = nil
    workout = nil
    day = nil
    restEnds = nil
    moveEnds = nil
    paused = false
    pausedAt = nil
    saveToHealth = save
    // The Health save finishes in workoutSession(_:didChangeTo:...) once the session has ended.
    session?.end()
  }

  private func startTicker() {
    ticker?.invalidate()
    ticker = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in
      self?.tick()
    }
  }

  private func tick() {
    now = Date()
    guard !paused else { return }
    if let left = remaining(until: restEnds) {
      if left <= 0 {
        restEnds = nil
        buzz(.start)
      } else {
        countdownBeep(left)
      }
    }
    if let left = remaining(until: moveEnds) {
      if left <= 0 {
        moveEnds = nil
        buzz(.stop)
      } else {
        countdownBeep(left)
      }
    }
  }

  /// A tap on the wrist at 3, 2, 1.
  private func countdownBeep(_ left: Int) {
    if left <= 3 && left != lastBeep {
      lastBeep = left
      buzz(.click)
    }
  }

  private func buzz(_ type: WKHapticType) {
    WKInterfaceDevice.current().play(type)
  }

  // MARK: Apple Health

  private func startHealth(_ workout: WatchWorkout) {
    guard HKHealthStore.isHealthDataAvailable() else { return }
    let share: Set<HKSampleType> = [HKObjectType.workoutType(), Self.energyType]
    let read: Set<HKObjectType> = [Self.heartRateType, Self.energyType, HKObjectType.workoutType()]
    store.requestAuthorization(toShare: share, read: read) { [weak self] _, _ in
      DispatchQueue.main.async {
        self?.beginSession(workout)
      }
    }
  }

  private func beginSession(_ workout: WatchWorkout) {
    // Still the same workout (not finished while the permission sheet was up), and no session yet.
    guard self.workout == workout, session == nil else { return }
    let configuration = HKWorkoutConfiguration()
    configuration.activityType = workout.activityType
    configuration.locationType = .indoor
    do {
      let session = try HKWorkoutSession(healthStore: store, configuration: configuration)
      let builder = session.associatedWorkoutBuilder()
      builder.dataSource = HKLiveWorkoutDataSource(healthStore: store, workoutConfiguration: configuration)
      session.delegate = self
      builder.delegate = self
      self.session = session
      self.builder = builder
      session.startActivity(with: startDate)
      builder.beginCollection(withStart: startDate) { _, _ in }
      if paused {
        session.pause()
      }
    } catch {
      // No Health session: the workout carries on without heart rate.
    }
  }

  private func saveHealthWorkout(endingAt end: Date) {
    guard let builder = builder else { return }
    let save = saveToHealth
    self.session = nil
    self.builder = nil
    builder.endCollection(withEnd: end) { _, _ in
      guard save else {
        builder.discardWorkout()
        return
      }
      builder.addMetadata([HKMetadataKeyWorkoutBrandName: "Faith for Fitness"]) { _, _ in
        builder.finishWorkout { _, _ in }
      }
    }
  }
}

extension WorkoutManager: HKWorkoutSessionDelegate {
  func workoutSession(
    _ workoutSession: HKWorkoutSession,
    didChangeTo toState: HKWorkoutSessionState,
    from fromState: HKWorkoutSessionState,
    date: Date
  ) {
    guard toState == .ended else { return }
    DispatchQueue.main.async {
      self.saveHealthWorkout(endingAt: date)
    }
  }

  func workoutSession(_ workoutSession: HKWorkoutSession, didFailWithError error: Error) {}
}

extension WorkoutManager: HKLiveWorkoutBuilderDelegate {
  func workoutBuilderDidCollectEvent(_ workoutBuilder: HKLiveWorkoutBuilder) {}

  func workoutBuilder(_ workoutBuilder: HKLiveWorkoutBuilder, didCollectDataOf collectedTypes: Set<HKSampleType>) {
    let bpm = HKUnit.count().unitDivided(by: HKUnit.minute())
    let heart = workoutBuilder.statistics(for: Self.heartRateType)
    let energy = workoutBuilder.statistics(for: Self.energyType)
    let latest = heart?.mostRecentQuantity()?.doubleValue(for: bpm)
    let average = heart?.averageQuantity()?.doubleValue(for: bpm)
    let kcal = energy?.sumQuantity()?.doubleValue(for: HKUnit.kilocalorie())
    DispatchQueue.main.async {
      if let latest = latest { self.heartRate = latest }
      if let average = average { self.avgHeartRate = average }
      if let kcal = kcal { self.calories = kcal }
    }
  }
}
