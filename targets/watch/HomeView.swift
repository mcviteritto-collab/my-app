import SwiftUI

/// Today's workout from the phone, or what to do to get one.
struct HomeView: View {
  @EnvironmentObject private var link: PhoneLink

  var body: some View {
    // Re-checks the date every minute, so the plan moves to the next day at midnight.
    TimelineView(.everyMinute) { context in
      content(now: context.date)
    }
  }

  @ViewBuilder
  private func content(now: Date) -> some View {
    if let plan = link.plan {
      if !plan.signedIn {
        Notice(text: "Sign in to Faith for Fitness on your iPhone to get started.")
      } else if let day = plan.day(for: now) {
        DayView(plan: plan, day: day)
      } else {
        Notice(text: "Open Faith for Fitness on your iPhone to load today's workout.")
      }
    } else {
      Notice(text: "Open Faith for Fitness on your iPhone to load your workouts.")
    }
  }
}

private struct DayView: View {
  @EnvironmentObject private var link: PhoneLink
  @EnvironmentObject private var workout: WorkoutManager
  let plan: WatchPlan
  let day: WatchDay

  private var isFirstDay: Bool { plan.days?.first?.date == day.date }

  /// Grace Streak once today counts (nil when the phone's streak is from another day).
  private var streakWithToday: Int? {
    guard isFirstDay, let streak = plan.streak else { return nil }
    return plan.streakTodayDone == true ? streak : streak + 1
  }

  var body: some View {
    let w = day.workout
    let done = link.isDone(day)
    ScrollView {
      VStack(alignment: .leading, spacing: 8) {
        Text(done ? "DONE TODAY" : w.rest ? "REST DAY" : "TODAY")
          .font(.caption2.weight(.heavy))
          .foregroundStyle(Color.accentColor)
        Text("\(w.emoji) \(w.title)")
          .font(.headline)
        Text(w.eyebrow)
          .font(.caption2)
          .foregroundStyle(.secondary)

        if day.locked {
          Label("Unlock this workout with Plus in the iPhone app.", systemImage: "lock.fill")
            .font(.footnote)
        } else if done {
          Label("Nice work. Rest in Him.", systemImage: "checkmark.circle.fill")
            .font(.footnote)
            .foregroundStyle(Color.accentColor)
          Button("Train again") { start() }
        } else if w.rest {
          Text("Recover, refuel and rest in Him.")
            .font(.footnote)
          if !w.blocks.isEmpty {
            Button("Start light session") { start() }
          }
        } else {
          Button { start() } label: {
            Label("Start", systemImage: "play.fill")
              .font(.headline)
              .frame(maxWidth: .infinity)
              .foregroundStyle(.black)
          }
          .buttonStyle(.borderedProminent)
          .tint(Color.accentColor)
        }

        if let streak = currentStreak(done: done), streak > 0 {
          Label("Grace Streak: \(streak) day\(streak == 1 ? "" : "s")", systemImage: "flame.fill")
            .font(.footnote.weight(.semibold))
        }

        if !day.locked && !w.rest {
          MoveList(workout: w)
        }

        VerseCard(verse: day.verse)
      }
    }
    .navigationTitle("Faith")
  }

  private func currentStreak(done: Bool) -> Int? {
    guard isFirstDay, let streak = plan.streak else { return nil }
    // Finished here but the phone hasn't counted it yet.
    return done && plan.streakTodayDone != true ? streak + 1 : streak
  }

  private func start() {
    workout.start(day, streakAfter: streakWithToday)
  }
}

private struct MoveList: View {
  let workout: WatchWorkout

  var body: some View {
    VStack(alignment: .leading, spacing: 4) {
      ForEach(Array(workout.blocks.enumerated()), id: \.offset) { _, block in
        Text(block.label.uppercased())
          .font(.caption2.weight(.bold))
          .foregroundStyle(.secondary)
          .padding(.top, 4)
        ForEach(Array(block.moves.enumerated()), id: \.offset) { _, move in
          HStack(alignment: .firstTextBaseline) {
            Text(move.name)
              .font(.footnote)
            Spacer(minLength: 4)
            Text(move.amount)
              .font(.footnote.weight(.semibold))
              .foregroundStyle(Color.accentColor)
          }
        }
      }
    }
  }
}

struct VerseCard: View {
  let verse: WatchVerse

  var body: some View {
    VStack(alignment: .leading, spacing: 4) {
      Text("VERSE OF THE DAY")
        .font(.caption2.weight(.heavy))
        .foregroundStyle(Color.accentColor)
      Text(verse.text)
        .font(.footnote)
      Text(verse.ref)
        .font(.caption2.weight(.semibold))
        .foregroundStyle(.secondary)
    }
    .padding(10)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(RoundedRectangle(cornerRadius: 12).fill(Color.white.opacity(0.08)))
  }
}

/// The wordmark with a short message, for when there's no workout to show yet.
private struct Notice: View {
  let text: String

  var body: some View {
    ScrollView {
      VStack(spacing: 10) {
        VStack(spacing: 2) {
          Text("FAITH")
            .font(.system(size: 30, weight: .black))
            .italic()
          Text("FOR FITNESS")
            .font(.system(size: 11, weight: .heavy))
            .foregroundStyle(Color.accentColor)
        }
        Image(systemName: "iphone")
          .font(.title3)
          .foregroundStyle(.secondary)
        Text(text)
          .font(.footnote)
          .multilineTextAlignment(.center)
      }
      .frame(maxWidth: .infinity)
    }
  }
}
