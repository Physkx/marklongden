fn update(
    comptime lanes: usize,
    up: [*]const u8,
    mid: [*]const u8,
    down: [*]const u8,
    next: [*]u8,
    age: [*]u16,
    left: usize,
    x: usize,
    right: usize,
) u32 {
    const Bytes = @Vector(lanes, u8);
    const Ages = @Vector(lanes, u16);
    const current: Bytes = mid[x..][0..lanes].*;
    const neighbours = @as(Bytes, up[left..][0..lanes].*) + @as(Bytes, up[x..][0..lanes].*) +
        @as(Bytes, up[right..][0..lanes].*) + @as(Bytes, mid[left..][0..lanes].*) +
        @as(Bytes, mid[right..][0..lanes].*) + @as(Bytes, down[left..][0..lanes].*) +
        @as(Bytes, down[x..][0..lanes].*) + @as(Bytes, down[right..][0..lanes].*);
    const alive = (neighbours | current) == @as(Bytes, @splat(3));
    const previous: Ages = age[x..][0..lanes].*;
    const surviving = @min(previous, @as(Ages, @splat(64999))) + @as(Ages, @splat(1));
    const live_age = @select(u16, current != @as(Bytes, @splat(0)), surviving, @as(Ages, @splat(1)));
    age[x..][0..lanes].* = @select(u16, alive, live_age, @as(Ages, @splat(0)));
    const live_bytes: Bytes = @intFromBool(alive);
    next[x..][0..lanes].* = live_bytes;
    if (lanes == 1) return live_bytes[0];
    return @popCount(@as(u16, @bitCast(alive)));
}

export fn step(cells: [*]const u8, next: [*]u8, age: [*]u16, cols: u32, rows: u32, hash_out: usize) u32 {
    var population: u32 = 0;
    if (cols > 0) for (0..rows) |y| {
        const up = cells + (if (y == 0) rows - 1 else y - 1) * cols;
        const down = cells + (if (y + 1 == rows) 0 else y + 1) * cols;
        const offset = y * cols;
        const mid = cells + offset;
        const dest = next + offset;
        const ages = age + offset;
        var x: usize = 0;
        while (x < cols) {
            if (x > 0 and cols - x > 16) {
                population += update(16, up, mid, down, dest, ages, x - 1, x, x + 1);
                x += 16;
            } else {
                const left = if (x == 0) cols - 1 else x - 1;
                const right = if (x + 1 == cols) 0 else x + 1;
                population += update(1, up, mid, down, dest, ages, left, x, right);
                x += 1;
            }
        }
    };
    if (hash_out != 0) {
        var hash: u32 = 0x811c9dc5;
        for (next[0 .. cols * rows]) |cell| hash = (hash ^ cell) *% 0x01000193;
        const out: *u32 = @ptrFromInt(hash_out);
        out.* = hash;
    }
    return population;
}
