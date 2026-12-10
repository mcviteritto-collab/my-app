Pod::Spec.new do |s|
  s.name           = 'WatchConnect'
  s.version        = '1.0.0'
  s.summary        = 'Links the Faith for Fitness iPhone app to its Apple Watch app.'
  s.description    = 'Sends today\'s workout to the Apple Watch and receives workouts finished there.'
  s.author         = 'Faith for Fitness'
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '15.1' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'WatchConnectivity'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
