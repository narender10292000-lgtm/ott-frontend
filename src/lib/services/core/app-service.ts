import { MovieService } from '../movie';
import { PlatformService } from '../platform';
import { APIService } from './api-service';

class AppService {
	apiService: APIService;
	movieService: MovieService;
	platformService: PlatformService;

	constructor() {
		this.apiService = new APIService();
		this.movieService = new MovieService(this.apiService);
		this.platformService = new PlatformService(this.apiService);
	}
}

export const appService = new AppService();
