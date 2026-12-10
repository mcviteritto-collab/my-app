import Foundation
import HealthKit

// The plan the iPhone sends. Keep in sync with the types in src/lib/watch.ts.

struct WatchMove: Codable, Hashable {
  let name: String
  let amount: String
}

struct WatchBlock: Codable, Hashable {
  let label: String
  let moves: [WatchMove]
}

struct WatchVerse: Codable, Hashable {
  let ref: String
  let text: String
}

struct WatchWorkout: Codable, Hashable {
  let id: String
  let title: String
  let emoji: String
  let eyebrow: String
  let kind: String
  let rest: Bool
  let rounds: Int
  let restSec: Int
  let restBetweenMoves: Bool
  let blocks: [WatchBlock]

  /// Every move in order, with the block it belongs to.
  var steps: [Step] {
    blocks.flatMap { block in block.moves.map { Step(block: block.label, move: $0) } }
  }

  var activityType: HKWorkoutActivityType {
    switch kind {
    case "hiit": return .highIntensityIntervalTraining
    case "strength": return .traditionalStrengthTraining
    default: return .functionalStrengthTraining
    }
  }
}

struct Step: Hashable {
  let block: String
  let move: WatchMove
}

struct WatchDay: Codable, Hashable {
  let date: String
  let workout: WatchWorkout
  let locked: Bool
  let done: Bool
  let verse: WatchVerse
}

struct WatchPlan: Codable {
  let v: Int
  let signedIn: Bool
  let name: String?
  let streak: Int?
  let streakTodayDone: Bool?
  let days: [WatchDay]?

  static func decode(_ json: String) -> WatchPlan? {
    try? JSONDecoder().decode(WatchPlan.self, from: Data(json.utf8))
  }

  /// The day matching the watch's own calendar day, if the phone sent it.
  func day(for date: Date) -> WatchDay? {
    let key = DayKey.of(date)
    return days?.first { $0.date == key }
  }
}

/// A workout finished on the watch, sent to the phone. Keep in sync with WatchFinished in src/lib/watch.ts.
struct FinishedWorkout: Codable {
  let uid: String
  let workoutId: String
  let title: String
  let start: String
  let end: String
  let kcal: Int?
  let avgHR: Int?
}

enum DayKey {
  /// Local "YYYY-MM-DD", the same format the phone uses.
  static func of(_ date: Date) -> String {
    let c = Calendar.current.dateComponents([.year, .month, .day], from: date)
    return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
  }
}

enum ISOTime {
  private static let formatter: ISO8601DateFormatter = {
    let f = ISO8601DateFormatter()
    f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    return f
  }()

  /// "2026-12-07T19:46:38.758Z", the same format as JavaScript's toISOString().
  static func string(_ date: Date) -> String {
    formatter.string(from: date)
  }
}

enum Amount {
  /// Seconds for timed moves ("30 sec", "45 sec each", "1 min"); nil for reps and sets.
  static func seconds(_ amount: String) -> Int? {
    let text = amount.lowercased()
    let digits = String(text.prefix { $0.isNumber })
    guard let n = Int(digits), n > 0 else { return nil }
    let unit = text.dropFirst(digits.count).trimmingCharacters(in: .whitespaces)
    if unit.hasPrefix("sec") || unit == "s" || unit.hasPrefix("s ") { return n }
    if unit.hasPrefix("min") { return n * 60 }
    return nil
  }
}

/// "4:05", or "1:02:09" past an hour.
func timeText(_ seconds: Int) -> String {
  let s = max(0, seconds)
  return s >= 3600
    ? String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60)
    : String(format: "%d:%02d", s / 60, s % 60)
}
