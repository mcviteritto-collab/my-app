import SwiftUI

/// Shown after Done: the numbers, the Grace Streak and the verse.
struct SummaryView: View {
  @EnvironmentObject private var workout: WorkoutManager
  let summary: WorkoutSummary

  var body: some View {
    ScrollView {
      VStack(spacing: 10) {
        Image(systemName: "checkmark.circle.fill")
          .font(.system(size: 40))
          .foregroundStyle(Color.accentColor)
        Text("Workout done")
          .font(.headline)
        Text(summary.title)
          .font(.footnote)
          .foregroundStyle(.secondary)
          .multilineTextAlignment(.center)

        HStack {
          Stat(value: timeText(summary.seconds), label: "TIME")
          Stat(value: summary.kcal > 0 ? "\(summary.kcal)" : "--", label: "KCAL")
          Stat(value: summary.avgHR > 0 ? "\(summary.avgHR)" : "--", label: "AVG BPM")
        }

        if let streak = summary.streak, streak > 0 {
          Label("Grace Streak: \(streak) day\(streak == 1 ? "" : "s")", systemImage: "flame.fill")
            .font(.footnote.weight(.semibold))
        }

        Text("Sent to your iPhone. It syncs when your phone is nearby.")
          .font(.caption2)
          .foregroundStyle(.secondary)
          .multilineTextAlignment(.center)

        VerseCard(verse: summary.verse)

        Button { workout.closeSummary() } label: {
          Text("Amen")
            .font(.headline)
            .frame(maxWidth: .infinity)
            .foregroundStyle(.black)
        }
        .buttonStyle(.borderedProminent)
        .tint(Color.accentColor)
      }
    }
  }
}

private struct Stat: View {
  let value: String
  let label: String

  var body: some View {
    VStack(spacing: 0) {
      Text(value)
        .font(.system(size: 16, weight: .bold, design: .rounded).monospacedDigit())
        .lineLimit(1)
        .minimumScaleFactor(0.6)
      Text(label)
        .font(.system(size: 9, weight: .heavy))
        .foregroundStyle(.secondary)
    }
    .frame(maxWidth: .infinity)
  }
}
