#import <AppKit/AppKit.h>
#import <objc/runtime.h>
#import <sys/socket.h>
#import <sys/stat.h>
#import <libproc.h>

void *blood_mac_nswindow(uint64_t host);
uint64_t blood_ui_set_visible(uint64_t host, uint64_t visible);

uint64_t wlkr_ui_system_dark(void) {
    @autoreleasepool {
        NSString *style = [NSUserDefaults.standardUserDefaults stringForKey:@"AppleInterfaceStyle"];
        return [style isEqualToString:@"Dark"] ? 1 : 0;
    }
}

uint64_t wlkr_ui_reduced_motion(void) {
    @autoreleasepool {
        return NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion ? 1 : 0;
    }
}

uint64_t wlkr_ui_user(void) { return geteuid(); }

uint64_t wlkr_ui_own_path(uint8_t *out, size_t room) { return (uint64_t)MAX(0, proc_pidpath(getpid(), out, (uint32_t)room)); }

static bool only_ours(const char *path) {
    if (mkdir(path, S_IRWXU) != 0 && errno != EEXIST) return false;
    struct stat it;
    if (lstat(path, &it) != 0 || !S_ISDIR(it.st_mode) || it.st_uid != geteuid()) return false;
    return (it.st_mode & ACCESSPERMS) == S_IRWXU;
}

uint64_t wlkr_ui_only_ours(const uint8_t *path, size_t len) {
    char whole[PATH_MAX];
    int n = snprintf(whole, sizeof whole, "%.*s", (int)len, (const char *)path);
    return n > 0 && (size_t)n < sizeof whole && only_ours(whole) ? 1 : 0;
}

uint64_t wlkr_ui_door_folder(const uint8_t *name, size_t name_len, uint8_t *out, size_t room) {
    char base[PATH_MAX];
    size_t base_len = confstr(_CS_DARWIN_USER_CACHE_DIR, base, sizeof base);
    if (base_len == 0 || base_len > sizeof base) return 0;
    int len = snprintf((char *)out, room, "%s%.*s", base, (int)name_len, (const char *)name);
    if (len <= 0 || (size_t)len >= room) return 0;
    return only_ours((char *)out) ? (uint64_t)len : 0;
}

void wlkr_ui_door_buffer(int32_t line, uint32_t bytes) {
    int most = (int)bytes;
    setsockopt(line, SOL_SOCKET, SO_SNDBUF, &most, sizeof most);
}

void wlkr_ui_show_behind(uint64_t host) {
    @autoreleasepool {
        if (!blood_mac_nswindow(host)) return;
        Method raise = class_getInstanceMethod(NSWindow.class, @selector(makeKeyAndOrderFront:));
        Method activate = class_getInstanceMethod(NSApplication.class, @selector(activateIgnoringOtherApps:));
        IMP behind = method_getImplementation(class_getInstanceMethod(NSWindow.class, @selector(orderBack:)));
        IMP stay = imp_implementationWithBlock(^(id app, BOOL force) {});
        IMP was_raise = method_setImplementation(raise, behind);
        IMP was_activate = method_setImplementation(activate, stay);
        blood_ui_set_visible(host, 1);
        method_setImplementation(raise, was_raise);
        method_setImplementation(activate, was_activate);
        imp_removeBlock(stay);
    }
}

static id leaving;
static bool hides;

static void hide_now(uint64_t host) {
    blood_ui_set_visible(host, 0);
    [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
}

void wlkr_ui_hide(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        if (!window) return;
        bool full = (window.styleMask & NSWindowStyleMaskFullScreen) != 0;
        hides = true;
        if (!full && !leaving) return hide_now(host);
        if (leaving) return;
        leaving = [NSNotificationCenter.defaultCenter addObserverForName:nil object:window queue:nil usingBlock:^(NSNotification *note) {
            bool left = [note.name isEqualToString:NSWindowDidExitFullScreenNotification];
            if (!left && ![note.name isEqualToString:@"BloodUiWindowDidFailToExitFullScreenNotification"]) return;
            [NSNotificationCenter.defaultCenter removeObserver:leaving];
            leaving = nil;
            if (left && hides) hide_now(host);
        }];
        [window toggleFullScreen:nil];
    }
}

void wlkr_ui_keep(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        hides = false;
        if (!window) return;
        if (NSApp.hidden) [NSApp unhideWithoutActivation];
        if (window.miniaturized) [window deminiaturize:nil];
    }
}

uint64_t wlkr_ui_lost(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        return window && (!window.visible || window.miniaturized || NSApp.hidden) ? 1 : 0;
    }
}

void wlkr_ui_stay_on_screen(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        NSScreen *screen = window.screen ?: NSScreen.mainScreen;
        if (!window || !screen || (window.styleMask & NSWindowStyleMaskFullScreen)) return;
        NSRect seen = screen.visibleFrame;
        NSRect at = window.frame;
        CGFloat x = MAX(NSMinX(seen), MIN(NSMinX(at), NSMaxX(seen) - NSWidth(at)));
        CGFloat y = MIN(NSMaxY(seen) - NSHeight(at), MAX(NSMinY(at), NSMinY(seen)));
        if (x != NSMinX(at) || y != NSMinY(at)) [window setFrameOrigin:NSMakePoint(x, y)];
    }
}

void wlkr_ui_stay_awake(uint64_t on) {
    static id work;
    @autoreleasepool {
        if (on && !work) {
            work = [NSProcessInfo.processInfo beginActivityWithOptions:NSActivityUserInitiatedAllowingIdleSystemSleep reason:@"Taking steps by command"];
        } else if (!on && work) {
            [NSProcessInfo.processInfo endActivity:work];
            work = nil;
        }
    }
}
