import SwiftUI

@main
struct FaithWatchApp: App {
  @StateObject private var link = PhoneLink()
  @StateObject private var workout = WorkoutManager()

  var body: some Scene {
    WindowGroup {
      RootView()
        .environmentObject(link)
        .environmentObject(workout)
    }
  }
}

/// Summary after Done, the workout while one runs, otherwise today's plan.
struct RootView: View {
  @EnvironmentObject private var workout: WorkoutManager

  var body: some View {
    if let summary = workout.summary {
      SummaryView(summary: summary)
    } else if workout.workout != nil {
      WorkoutView()
    } else {
      NavigationStack {
        HomeView()
      }
    }
  }
}
