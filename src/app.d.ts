declare global {
	namespace App {
		interface PageState {
			canGoBack?: boolean;
			plate?: string;
		}
	}
}

export {};
