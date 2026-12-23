const FRAMES_TO_REACH_SCREEN = 3;

export const swipeShowsSavedPage = () => CSS.supports('-webkit-touch-callout', 'none');

export async function untilOnScreen() {
	for (let frame = 0; frame < FRAMES_TO_REACH_SCREEN; frame++) await new Promise(requestAnimationFrame);
}
