/**
 * The Faith for Fitness Apple Watch app (SwiftUI). @bacons/apple-targets turns this folder into a
 * watchOS target during prebuild; the Swift files here are the source and survive prebuild.
 * @type {import('@bacons/apple-targets/app.plugin').Config}
 */
module.exports = {
  type: 'watch',
  name: 'FaithWatch',
  displayName: 'Faith for Fitness',
  // com.faithforfitness.app.watchkitapp
  bundleIdentifier: '.watchkitapp',
  // watchOS 10 = Apple Watch Series 4 and newer.
  deploymentTarget: '10.0',
  icon: '../../assets/images/brand/icon.png',
  colors: { $accent: '#C6F432' },
  entitlements: {
    'com.apple.developer.healthkit': true,
    'com.apple.developer.healthkit.access': [],
  },
};
