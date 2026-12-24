// One world-space sun direction keeps the visible disc, lighting and projected
// canopy shade aligned. Gold is 3.49 degrees above the horizontal plane.
export const SUN_DIRECTIONS=Object.freeze({
 day:Object.freeze([-45,65,35]),
 gold:Object.freeze([-65,4.5,35]),
 night:Object.freeze([-72,25,21])
});

export const GOLDEN_ATMOSPHERE=Object.freeze({
 light:0xff9662,sky:0xa4b1cb,ground:0x745747,disc:'#ff623b',horizon:'#ec9a74',
 skyPalette:Object.freeze(['#55629b','#b98795','#ec9a74','#ffe5b9','#937b9b'])
});
