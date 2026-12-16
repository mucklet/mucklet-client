import { Model } from 'modapp-resource';
import { relistenResource } from 'utils/listenResource';
import Err from 'classes/Err';

import RouteReleasesComponent from './RouteReleasesComponent';
import types from './routeReleasesTypes';
import './routeReleases.scss';

const pathDef = [
	[ 'page', '$pageNr', 'release', '$releaseId' ],
	[ 'page', '$pageNr' ],
	[ 'release', '$releaseId' ],
];

const errReleaseNotFound = new Err('routeReleases.releaseNotFound', "Release not found.");

/**
 * RouteReleases adds the releases route.
 */
class RouteReleases {

	constructor(app, params) {
		this.app = app;

		this.app.require([
			'api',
			'router',
			'routeError',
			'auth',
			'dialogCreateRelease',
			'confirm',
			'toaster',
			'dialogEditReleaseTemplate',
		], this._init.bind(this));
	}

	_init(module) {
		this.module = Object.assign({ self: this }, module);

		this.model = new Model({ data: {
			type: Object.keys(types)[0],
			releases: null,
			release: null,
			user: null,
			error: null,
		}, eventBus: this.app.eventBus });

		for (let key in types) {
			let t = types[key];
			this.module.router.addRoute({
				id: t.id,
				icon: t.icon,
				name: t.name,
				component: new RouteReleasesComponent(this.module, this.model, key),
				setState: params => this._setState(t.key, params),
				getUrl: params => {
					const p = Object.assign({}, params);
					// Delete zero object
					if (!p.pageNr || p.pageNr < 0) {
						delete p.pageNr;
					}
					return this.module.router.createDefUrl(p, pathDef);
				},
				parseUrl: parts => {
					let params = this.module.router.parseDefUrl(parts, pathDef);
					if (params?.pageNr) {
						let pageNr = Number(params.pageNr);
						if (!pageNr || pageNr < 0) {
							delete params.pageNr;
						} else {
							params.pageNr = pageNr;
						}
					}
					return params;
				},
				order: t.order,
			});
		}
	}

	/**
	 * Sets the route to the router.
	 * @param {"realm"|"node"} type Type of release
	 * @param {{
	 * 	releaseId?: string;
	 * }} params - Route parameters.
	 */
	setRoute(type, params) {
		let t = types[type];
		if (!t) {
			throw "Invalid release type: " + type;
		}
		this.module.router.setRoute(t.id, params);
	}

	async _setState(type, params) {
		try {
			await this.module.auth.getUserPromise();
			if (params?.releaseId) {
				const release = await this.module.api.get(`control.overseer.release.${params.releaseId}`);
				if (release.type != type) {
					throw errReleaseNotFound;
				}
				return this._setModel({ type, release, pageNr: params.pageNr });
			} else {
				return this._setModel({ type, pageNr: params.pageNr });
			}
		} catch (error) {
			console.error(error);
			return this._setModel({ type, error });
		}
	}

	_setModel(props) {
		props = props || {};
		return this.model.set({
			type: props.type || 'realm',
			release: relistenResource(this.model.release, props.release),
			pageNr: props.pageNr || 0,
			error: props.error || null,
		});
	}

	dispose() {
		for (let key in types) {
			let t = types[key];
			this.module.router.removeRoute(t.id);
		}
		this._setModel();
	}
}

export default RouteReleases;
