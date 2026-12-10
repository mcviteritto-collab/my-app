import SwiftUI

/// The workout in progress: swipe right for Done, Pause and Discard.
struct WorkoutView: View {
  @State private var page = 1

  var body: some View {
    TabView(selection: $page) {
      ControlsView().tag(0)
      MovesView().tag(1)
    }
    .tabViewStyle(.page)
  }
}

private struct ControlsView: View {
  @EnvironmentObject private var link: PhoneLink
  @EnvironmentObject private var workout: WorkoutManager
  @State private var confirmDiscard = false

  var body: some View {
    ScrollView {
      VStack(spacing: 8) {
        Button { workout.finish(link: link) } label: {
          Label("Done", systemImage: "checkmark")
            .font(.headline)
            .frame(maxWidth: .infinity)
            .foregroundStyle(.black)
        }
        .buttonStyle(.borderedProminent)
        .tint(Color.accentColor)

        Button { workout.togglePause() } label: {
          Label(workout.paused ? "Resume" : "Pause", systemImage: workout.paused ? "play.fill" : "pause.fill")
            .frame(maxWidth: .infinity)
        }
        .tint(.yellow)

        Button(role: .destructive) { confirmDiscard = true } label: {
          Label("Discard", systemImage: "trash")
            .frame(maxWidth: .infinity)
        }
      }
    }
    .alert("Discard this workout?", isPresented: $confirmDiscard) {
      Button("Discard", role: .destructive) { workout.discard() }
      Button("Keep going", role: .cancel) {}
    } message: {
      Text("It won't be saved or count toward your streak.")
    }
  }
}

private struct MovesView: View {
  @EnvironmentObject private var link: PhoneLink
  @EnvironmentObject private var workout: WorkoutManager

  var body: some View {
    ScrollView {
      VStack(spacing: 8) {
        MetricsRow()
        if let left = workout.remaining(until: workout.restEnds) {
          RestPanel(left: left)
        } else if let step = workout.current {
          MovePanel(step: step)
        }
      }
    }
  }
}

/// Time, live heart rate and calories.
private struct MetricsRow: View {
  @EnvironmentObject private var workout: WorkoutManager

  var body: some View {
    HStack {
      Text(timeText(workout.elapsed(at: workout.now)))
        .foregroundStyle(workout.paused ? Color.yellow : Color.accentColor)
      Spacer(minLength: 2)
      Label(workout.heartRate > 0 ? "\(Int(workout.heartRate))" : "--", systemImage: "heart.fill")
        .foregroundStyle(.red)
      Spacer(minLength: 2)
      Label("\(Int(workout.calories))", systemImage: "flame.fill")
        .foregroundStyle(.orange)
    }
    .font(.system(size: 14, weight: .semibold, design: .rounded).monospacedDigit())
    .labelStyle(CompactLabel())
  }
}

private struct CompactLabel: LabelStyle {
  func makeBody(configuration: Configuration) -> some View {
    HStack(spacing: 2) {
      configuration.icon.font(.system(size: 11))
      configuration.title
    }
  }
}

private struct MovePanel: View {
  @EnvironmentObject private var link: PhoneLink
  @EnvironmentObject private var workout: WorkoutManager
  let step: Step

  private var progress: String {
    var text = "MOVE \(workout.stepIndex + 1) OF \(workout.steps.count)"
    if let rounds = workout.workout?.rounds, rounds > 1 {
      text += " · ROUND \(workout.round)/\(rounds)"
    }
    return text
  }

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text(progress)
        .font(.caption2.weight(.heavy))
        .foregroundStyle(.secondary)
      Text(step.move.name)
        .font(.title3.weight(.bold))
        .lineLimit(3)
        .minimumScaleFactor(0.7)
      if let left = workout.remaining(until: workout.moveEnds) {
        Text(timeText(left))
          .font(.system(size: 34, weight: .black, design: .rounded).monospacedDigit())
          .foregroundStyle(Color.accentColor)
      } else {
        Text(step.move.amount)
          .font(.title3.weight(.heavy))
          .foregroundStyle(Color.accentColor)
      }
      Text(step.block)
        .font(.caption2)
        .foregroundStyle(.secondary)
        .lineLimit(2)

      if let seconds = Amount.seconds(step.move.amount), workout.moveEnds == nil {
        Button { workout.startMoveTimer() } label: {
          Label("Start \(timeText(seconds))", systemImage: "timer")
            .frame(maxWidth: .infinity)
        }
      }

      HStack(spacing: 6) {
        Button("Rest") { workout.rest() }
        if workout.isLastStep {
          Button { workout.finish(link: link) } label: {
            Text("Done").foregroundStyle(.black)
          }
          .buttonStyle(.borderedProminent)
          .tint(Color.accentColor)
        } else {
          Button { workout.next() } label: {
            Text("Next").foregroundStyle(.black)
          }
          .buttonStyle(.borderedProminent)
          .tint(Color.accentColor)
        }
      }

      if workout.canGoBack {
        Button("Back a move") { workout.back() }
          .font(.footnote)
          .buttonStyle(.plain)
          .foregroundStyle(.secondary)
          .frame(maxWidth: .infinity)
      }
    }
  }
}

private struct RestPanel: View {
  @EnvironmentObject private var workout: WorkoutManager
  let left: Int

  var body: some View {
    VStack(spacing: 6) {
      Text("REST")
        .font(.caption2.weight(.heavy))
        .foregroundStyle(Color.accentColor)
      Text(timeText(left))
        .font(.system(size: 44, weight: .black, design: .rounded).monospacedDigit())
      if let step = workout.current {
        Text("Up next: \(step.move.name)")
          .font(.footnote)
          .foregroundStyle(.secondary)
          .multilineTextAlignment(.center)
      }
      HStack(spacing: 6) {
        Button("+15s") { workout.addRest(15) }
        Button("Skip") { workout.skipRest() }
      }
    }
  }
}
