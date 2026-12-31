#import <AppKit/AppKit.h>

void *blood_mac_nswindow(uint64_t host);
int wlkr_ui_pair(int ends[2]);

@interface WlkrUiFigure : NSObject
@property NSStatusItem *item;
@property int to;
@end

@implementation WlkrUiFigure

- (void)say:(NSString *)word {
    NSData *line = [[word stringByAppendingString:@"\n"] dataUsingEncoding:NSUTF8StringEncoding];
    write(self.to, line.bytes, line.length);
}

- (void)clicked:(id)sender { [self say:@"?"]; }

- (void)press:(NSMenuItem *)line { [self say:[@"=" stringByAppendingString:line.representedObject]]; }

@end

static WlkrUiFigure *figure;

static NSBitmapImageRep *rep_of(const uint8_t *pixels, size_t len, size_t across, CGFloat points) {
    if (len != across * across * 4) return nil;
    NSBitmapImageRep *rep = [[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL pixelsWide:(NSInteger)across pixelsHigh:(NSInteger)across bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:(NSInteger)across * 4 bitsPerPixel:32];
    memset(rep.bitmapData, 0, len);
    for (size_t at = 3; at < len; at += 4) rep.bitmapData[at] = pixels[at];
    rep.size = NSMakeSize(points, points);
    return rep;
}

static NSImage *picture_of(const uint8_t *small, size_t small_len, const uint8_t *large, size_t large_len, uint64_t side) {
    NSBitmapImageRep *once = rep_of(small, small_len, side, side), *twice = rep_of(large, large_len, side * 2, side);
    if (!once || !twice) return nil;
    NSImage *image = [[NSImage alloc] initWithSize:NSMakeSize(side, side)];
    [image addRepresentation:once];
    [image addRepresentation:twice];
    image.template = YES;
    return image;
}

static NSMenu *menu_of(const uint8_t *lines, size_t len, id target) {
    NSMenu *menu = [NSMenu new];
    menu.autoenablesItems = NO;
    NSArray *all = [NSJSONSerialization JSONObjectWithData:[NSData dataWithBytes:lines length:len] options:0 error:nil];
    for (NSDictionary *line in all) {
        if ([line[@"label"] length] == 0) {
            [menu addItem:NSMenuItem.separatorItem];
            continue;
        }
        NSMenuItem *item = [[NSMenuItem alloc] initWithTitle:line[@"label"] action:@selector(press:) keyEquivalent:@""];
        item.target = target;
        item.representedObject = line[@"key"];
        item.enabled = [line[@"ready"] boolValue];
        [menu addItem:item];
    }
    return menu;
}

int32_t wlkr_ui_figure(uint64_t host) {
    @autoreleasepool {
        int ends[2];
        if (!blood_mac_nswindow(host) || figure || wlkr_ui_pair(ends) != 0) return -1;
        figure = [WlkrUiFigure new];
        figure.to = ends[1];
        figure.item = [NSStatusBar.systemStatusBar statusItemWithLength:NSSquareStatusItemLength];
        figure.item.button.target = figure;
        figure.item.button.action = @selector(clicked:);
        [figure.item.button sendActionOn:NSEventMaskLeftMouseDown | NSEventMaskRightMouseDown];
        return ends[0];
    }
}

void wlkr_ui_figure_look(const uint8_t *small, size_t small_len, const uint8_t *large, size_t large_len, uint64_t side, const uint8_t *tip, size_t tip_len) {
    @autoreleasepool {
        NSString *words = [[NSString alloc] initWithBytes:tip length:tip_len encoding:NSUTF8StringEncoding];
        NSImage *image = picture_of(small, small_len, large, large_len, side);
        image.accessibilityDescription = words;
        figure.item.button.image = image;
        figure.item.button.toolTip = words;
    }
}

void wlkr_ui_figure_menu(const uint8_t *lines, size_t len) {
    @autoreleasepool {
        if (!figure) return;
        figure.item.menu = menu_of(lines, len, figure);
        [figure.item.button performClick:nil];
        figure.item.menu = nil;
    }
}

void wlkr_ui_figure_gone(void) {
    @autoreleasepool {
        if (!figure) return;
        [NSStatusBar.systemStatusBar removeStatusItem:figure.item];
        close(figure.to);
        figure = nil;
    }
}
