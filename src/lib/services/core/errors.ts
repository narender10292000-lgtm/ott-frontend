export class NetworkError extends Error {
	response: Response;
	constructor(message: string, response: Response) {
		super(message);
		this.name = this.constructor.name;
		this.response = response;
		// Maintains proper stack trace for where our error was thrown (only available on V8)
		// if ((Error as any).captureStackTrace) {
		//     (Error as any).captureStackTrace(this, NetworkError);
		// }
		const ErrorWithCapture = Error as typeof Error & {
			captureStackTrace: (
				target: object,
				constructor: new (message: string, response: Response) => NetworkError
			) => void;
		};

		if (ErrorWithCapture.captureStackTrace) {
			ErrorWithCapture.captureStackTrace(this, NetworkError);
		}
	}
}
