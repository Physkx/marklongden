export const SCRIPT_RETRY_KEY = 'ml-script-retries';

const RETRY_WAITS = [500, 1000, 2000, 4000, 8000, 16000];

const MISSING_FILE =
	/dynamically imported module|importing a module script failed|unable to preload css/i;

export const SCRIPT_RETRY = `(function(){var w=${JSON.stringify(RETRY_WAITS)};function retry(){var n;try{n=+sessionStorage.getItem('${SCRIPT_RETRY_KEY}')||0;if(n>=w.length)return;sessionStorage.setItem('${SCRIPT_RETRY_KEY}',n+1)}catch(e){return}setTimeout(function(){fetch(location.href,{cache:'no-store'}).then(function(r){if(r.ok)location.reload();else retry()},retry)},w[n])}window.onunhandledrejection=function(e){if(!e.reason||!${MISSING_FILE}.test(e.reason.message))return;window.onunhandledrejection=null;retry()}})();`;

export const isMissingFile = (error: unknown): boolean =>
	error instanceof Error && MISSING_FILE.test(error.message);

export function endScriptRetry(): void {
	window.onunhandledrejection = null;
	try {
		window.sessionStorage.removeItem(SCRIPT_RETRY_KEY);
	} catch {
		return;
	}
}
