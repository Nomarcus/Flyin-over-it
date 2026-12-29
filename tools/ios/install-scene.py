"""Opt the generated Capacitor iOS project into UIKit's scene lifecycle."""
from pathlib import Path
import plistlib

tools = Path(__file__).resolve().parent
app = tools.parents[1] / "ios/App/App"
info_path = app / "Info.plist"
info = plistlib.loads(info_path.read_bytes())
delegate_path = app / "AppDelegate.swift"
stock_delegate = delegate_path.read_text(encoding="utf-8")
scene_delegate = (tools / "scene-app-delegate.swift").read_text(encoding="utf-8")
storyboard = app / "Base.lproj/Main.storyboard"
if "CAPBridgeViewController" not in storyboard.read_text(encoding="utf-8"):
    raise SystemExit("Expected the stock Capacitor Main storyboard")

manifest = {
    "UIApplicationSupportsMultipleScenes": False,
    "UISceneConfigurations": {
        "UIWindowSceneSessionRoleApplication": [{
            "UISceneConfigurationName": "Default Configuration",
            "UISceneDelegateClassName": "$(PRODUCT_MODULE_NAME).SceneDelegate",
            "UISceneStoryboardFile": "Main",
        }],
    },
}
if info.get("UIApplicationSceneManifest") == manifest and stock_delegate == scene_delegate:
    print("UIKit scene lifecycle already installed")
else:
    if info.get("UIMainStoryboardFile") != "Main" or "UIApplicationSceneManifest" in info:
        raise SystemExit("Unexpected generated Info.plist; not replacing scene configuration")
    if ("class AppDelegate: UIResponder, UIApplicationDelegate" not in stock_delegate
            or "var window: UIWindow?" not in stock_delegate
            or "ApplicationDelegateProxy.shared" not in stock_delegate):
        raise SystemExit("Unexpected Capacitor AppDelegate; not replacing lifecycle")
    del info["UIMainStoryboardFile"]
    info["UIApplicationSceneManifest"] = manifest
    info["NSMotionUsageDescription"] = "Optional tilt controls use your device motion to steer the helicopter. Touch controls remain available."
    info["UIStatusBarHidden"] = True
    info["UIViewControllerBasedStatusBarAppearance"] = False
    delegate_path.write_text(scene_delegate, encoding="utf-8")
    info_path.write_bytes(plistlib.dumps(info, sort_keys=False))
    print("Installed UIKit scene lifecycle using the existing Main storyboard")
