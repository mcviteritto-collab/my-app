import ExpoModulesCore
import WatchConnectivity

/// The iPhone side of the Apple Watch link (JS: src/lib/watch.ts).
/// - Phone → watch: today's plan as one JSON string, sent as the application context (latest wins).
/// - Watch → phone: finished workouts via transferUserInfo (queued by the system until delivered).
///   They are saved to UserDefaults first, so none are lost while JS isn't running or listening;
///   the event is only a ping that tells JS to call takePending().
public class WatchConnectModule: Module {
  public func definition() -> ModuleDefinition {
    Name("WatchConnect")

    Events("onWatchMessage")

    OnCreate { [weak self] in
      WatchLink.shared.onMessage = {
        self?.sendEvent("onWatchMessage", [:])
      }
      WatchLink.shared.start()
    }

    OnDestroy {
      WatchLink.shared.onMessage = nil
    }

    Function("isSupported") { () -> Bool in
      WCSession.isSupported()
    }

    AsyncFunction("sendContext") { (json: String) -> Bool in
      WatchLink.shared.send(json)
    }

    Function("takePending") { () -> [String] in
      WatchLink.shared.takePending()
    }
  }
}

/// Owns the WCSession delegate. Kept as a strong singleton because WCSession only holds it weakly.
final class WatchLink: NSObject, WCSessionDelegate {
  static let shared = WatchLink()

  private let pendingKey = "faithforfitness.watch.pending"
  private let lock = NSLock()
  private var lastJSON: String?
  var onMessage: (() -> Void)?

  private var session: WCSession? {
    WCSession.isSupported() ? WCSession.default : nil
  }

  func start() {
    guard let session = session else { return }
    session.delegate = self
    if session.activationState != .activated {
      session.activate()
    }
  }

  /// Remembers the plan and sends it now if a watch with the app is ready, otherwise as soon as one is.
  func send(_ json: String) -> Bool {
    lock.lock()
    lastJSON = json
    lock.unlock()
    return push()
  }

  @discardableResult
  private func push() -> Bool {
    guard let session = session,
          session.activationState == .activated,
          session.isPaired,
          session.isWatchAppInstalled else { return false }
    lock.lock()
    let json = lastJSON
    lock.unlock()
    guard let json = json else { return false }
    do {
      try session.updateApplicationContext(["json": json])
      return true
    } catch {
      return false
    }
  }

  /// Workouts the watch sent that JS hasn't taken yet (each one a JSON string). Clears the queue.
  func takePending() -> [String] {
    lock.lock()
    defer { lock.unlock() }
    let queue = UserDefaults.standard.stringArray(forKey: pendingKey) ?? []
    UserDefaults.standard.removeObject(forKey: pendingKey)
    return queue
  }

  // MARK: WCSessionDelegate

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
    if activationState == .activated {
      push()
    }
  }

  func sessionDidBecomeInactive(_ session: WCSession) {}

  func sessionDidDeactivate(_ session: WCSession) {
    // The user switched to a different Apple Watch: start talking to the new one.
    session.activate()
  }

  func sessionWatchStateDidChange(_ session: WCSession) {
    // The watch app was just installed (or the watch paired): give it today's plan.
    push()
  }

  func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any]) {
    guard let json = userInfo["json"] as? String else { return }
    lock.lock()
    var queue = UserDefaults.standard.stringArray(forKey: pendingKey) ?? []
    queue.append(json)
    UserDefaults.standard.set(queue, forKey: pendingKey)
    lock.unlock()
    onMessage?()
  }
}
