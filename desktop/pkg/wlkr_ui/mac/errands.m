#import <AppKit/AppKit.h>
#import <fcntl.h>
#import <spawn.h>
#import <sys/socket.h>
#import <sys/wait.h>

extern char **environ;
void *blood_mac_nswindow(uint64_t host);

static const int64_t runs = 1000000;

int wlkr_ui_pair(int ends[2]) {
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, ends) != 0) return -1;
    int on = 1;
    for (int i = 0; i < 2; i++) {
        fcntl(ends[i], F_SETFD, FD_CLOEXEC);
        setsockopt(ends[i], SOL_SOCKET, SO_NOSIGPIPE, &on, sizeof on);
    }
    fcntl(ends[0], F_SETFL, O_NONBLOCK);
    return 0;
}

int64_t wlkr_ui_start(const uint8_t *words, size_t len, uint64_t stays, int32_t *lines, size_t count) {
    if (len == 0 || count < 2) return -1;
    size_t n = 0;
    for (size_t at = 0; at < len; at++) n += words[at] == 0;
    char **argv = calloc(n + 1, sizeof *argv);
    if (!argv) return -1;
    n = 0;
    for (size_t at = 0; at < len; at += strlen((const char *)words + at) + 1) argv[n++] = (char *)words + at;
    int out[2], err[2];
    if (wlkr_ui_pair(out) != 0) {
        free(argv);
        return -1;
    }
    if (wlkr_ui_pair(err) != 0) {
        close(out[0]);
        close(out[1]);
        free(argv);
        return -1;
    }
    posix_spawn_file_actions_t actions;
    posix_spawnattr_t attrs;
    posix_spawn_file_actions_init(&actions);
    posix_spawnattr_init(&attrs);
    posix_spawn_file_actions_addopen(&actions, 0, "/dev/null", O_RDONLY, 0);
    posix_spawn_file_actions_adddup2(&actions, out[1], 1);
    posix_spawn_file_actions_adddup2(&actions, err[1], 2);
    sigset_t usual;
    sigemptyset(&usual);
    sigaddset(&usual, SIGPIPE);
    posix_spawnattr_setsigdefault(&attrs, &usual);
    posix_spawnattr_setpgroup(&attrs, 0);
    posix_spawnattr_setflags(&attrs, POSIX_SPAWN_CLOEXEC_DEFAULT | POSIX_SPAWN_SETPGROUP | (stays ? 0 : POSIX_SPAWN_SETSIGDEF));
    pid_t process = 0;
    void (*was)(int) = signal(SIGPIPE, SIG_IGN);
    int refused = posix_spawnp(&process, argv[0], &actions, &attrs, argv, environ);
    signal(SIGPIPE, was);
    free(argv);
    posix_spawn_file_actions_destroy(&actions);
    posix_spawnattr_destroy(&attrs);
    close(out[1]);
    close(err[1]);
    if (refused != 0) {
        close(out[0]);
        close(err[0]);
        return -1;
    }
    lines[0] = out[0];
    lines[1] = err[0];
    return process;
}

int64_t wlkr_ui_ended(int64_t process) {
    int how = 0;
    pid_t got = waitpid((pid_t)process, &how, WNOHANG);
    if (got == 0) return runs;
    if (got < 0) return -1;
    return WIFEXITED(how) ? WEXITSTATUS(how) : -WTERMSIG(how);
}

void wlkr_ui_stop(int64_t process) {
    kill(-(pid_t)process, SIGKILL);
    waitpid((pid_t)process, NULL, 0);
}

static NSString *text_of(const uint8_t *bytes, size_t len) {
    return [[NSString alloc] initWithBytes:bytes length:len encoding:NSUTF8StringEncoding] ?: @"";
}

static NSURL *place_of(NSString *what) {
    if ([what hasPrefix:@"/"]) return [NSFileManager.defaultManager fileExistsAtPath:what] ? [NSURL fileURLWithPath:what] : nil;
    NSURL *url = [NSURL URLWithString:what];
    return [@[@"https", @"http", @"mailto"] containsObject:url.scheme.lowercaseString ?: @""] ? url : nil;
}

uint64_t wlkr_ui_open(const uint8_t *what, size_t len) {
    @autoreleasepool {
        NSURL *url = place_of(text_of(what, len));
        return url && [NSWorkspace.sharedWorkspace openURL:url] ? 1 : 0;
    }
}

int32_t wlkr_ui_choose(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        int ends[2];
        if (!window || wlkr_ui_pair(ends) != 0) return -1;
        int to = ends[1];
        NSOpenPanel *panel = NSOpenPanel.openPanel;
        panel.canChooseFiles = NO;
        panel.canChooseDirectories = YES;
        panel.canCreateDirectories = YES;
        [panel beginSheetModalForWindow:window completionHandler:^(NSModalResponse answer) {
            if (answer == NSModalResponseOK) {
                const char *path = panel.URL.fileSystemRepresentation;
                write(to, path, strlen(path));
            }
            close(to);
        }];
        return ends[0];
    }
}
