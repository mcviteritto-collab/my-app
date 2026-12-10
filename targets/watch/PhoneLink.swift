import Foundation
import WatchConnectivity

/// The watch side of the iPhone link (phone side: modules/watch-connect).
/// Receives today's plan and sends finished workouts back. The last plan is kept on the watch,
/// so the app works with the phone out of range.
final class PhoneLink: NSObject, ObservableObject, WCSessionDelegate {
  @Published private(set) var plan: WatchPlan?
  /// Workouts finished on this watch, by day ("YYYY-MM-DD" → workout ids), so "done" shows at once.
  @Published private(set) var doneHere: [String: [String]]

  private static let planKey = "plan.json"
  private static let doneKey = "done.here"

  override init() {
    let defaults = UserDefaults.standard
    doneHere = defaults.dictionary(forKey: PhoneLink.doneKey) as? [String: [String]] ?? [:]
    super.init()
    if let json = defaults.string(forKey: PhoneLink.planKey) {
      plan = WatchPlan.decode(json)
    }
    if WCSession.isSupported() {
      let session = WCSession.default
      session.delegate = self
      session.activate()
    }
  }

  func isDone(_ day: WatchDay) -> Bool {
    day.done || (doneHere[day.date]?.contains(day.workout.id) ?? false)
  }

  /// Marks the workout done here and queues it for the phone (delivered even if the phone is away now).
  func send(_ finished: FinishedWorkout, day: String) {
    // Only the last few days matter.
    let cutoff = DayKey.of(Date().addingTimeInterval(-3 * 86_400))
    var done = doneHere.filter { $0.key >= cutoff }
    done[day, default: []].append(finished.workoutId)
    doneHere = done
    UserDefaults.standard.set(done, forKey: PhoneLink.doneKey)

    guard WCSession.isSupported(),
          let data = try? JSONEncoder().encode(finished),
          let json = String(data: data, encoding: .utf8) else { return }
    WCSession.default.transferUserInfo(["json": json])
  }

  private func apply(_ context: [String: Any]) {
    guard let json = context["json"] as? String, let plan = WatchPlan.decode(json) else { return }
    UserDefaults.standard.set(json, forKey: PhoneLink.planKey)
    DispatchQueue.main.async {
      self.plan = plan
    }
  }

  // MARK: WCSessionDelegate

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
    // Picks up a plan the phone sent while this app was closed.
    let context = session.receivedApplicationContext
    if !context.isEmpty {
      apply(context)
    }
  }

  func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
    apply(applicationContext)
  }
}
