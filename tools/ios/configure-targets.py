"""Keep generated App and CocoaPods aligned on iOS 15+, for iPhone and iPad."""
from pathlib import Path
import plistlib
import re

project = Path("ios/App/App.xcodeproj/project.pbxproj")
text = project.read_text()
text, deployments = re.subn(r"IPHONEOS_DEPLOYMENT_TARGET = 13\.0;", "IPHONEOS_DEPLOYMENT_TARGET = 15.0;", text)
# Universal: iPhone (1) and iPad (2). iPhone-only ran letterboxed and upscaled on iPad.
families = text.count('TARGETED_DEVICE_FAMILY = "1,2";')
if not deployments or not families:
    raise SystemExit("Unexpected generated Xcode project; inspect deployment/device settings")
project.write_text(text)

info = plistlib.loads(Path("ios/App/App/Info.plist").read_bytes())
if len(info.get("UISupportedInterfaceOrientations~ipad", [])) != 4:
    raise SystemExit("iPad needs all four orientations for multitasking; inspect Info.plist")

pod = Path("ios/App/Podfile")
text = pod.read_text()
text, count = re.subn(r"""(?m)^platform :ios, ['"]13\.0['"]$""", "platform :ios, '15.0'", text)
hook = "  assertDeploymentTarget(installer)\n"
if count != 1 or text.count(hook) != 1:
    raise SystemExit("Unexpected generated Podfile; inspect deployment settings")
text = text.replace(hook, hook + """  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      key = 'IPHONEOS_DEPLOYMENT_TARGET'
      current = config.build_settings[key].to_f
      config.build_settings[key] = '15.0' if current < 15.0
    end
  end
""", 1)
pod.write_text(text)
