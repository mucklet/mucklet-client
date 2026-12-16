import { Elem, Txt } from 'modapp-base-component';
import { ModelComponent } from 'modapp-resource-component';
import l10n from 'modapp-l10n';
import PageHeader from 'components/PageHeader';
import FAIcon from 'components/FAIcon';
import PageList from 'components/PageList';
import RouteReleasesReleaseBadge from './RouteReleasesReleaseBadge';
import types from './routeReleasesTypes';

const itemsPerPage = 20;

/**
 * RouteReleasesReleases draws a list of release badge components.
 */
class RouteReleasesReleases {
	constructor(module, model, releases, user) {
		this.module = module;
		this.model = model;
		this.type = types[model.type];
		this.releases = releases;
		this.user = user;
	}

	render(el) {
		this.elem = new Elem(n => n.elem('div', { className: 'routereleases-releases' }, [
			n.elem('div', { className: 'flex-row flex-end' }, [
				n.component(new PageHeader(this.type.name, "", { className: 'flex-1' })),
				n.elem('div', { className: 'flex-col' }, [
					n.elem('button', {
						className: 'btn fa small',
						events: {
							click: (c, ev) => {
								ev.stopPropagation();
								this.module.dialogCreateRelease.open(this.type.key, {
									onCreate: release => this.module.self.setRoute(this.type.key, { releaseId: release.id }),
								});
							},
						},
					}, [
						n.component(new FAIcon('plus')),
						n.component(new Txt(l10n.l('routeReleases.createRelease', "Create release"))),
					]),
				]),
			]),
			n.elem('div', { className: 'common--hr' }),

			// Releases
			n.component(new ModelComponent(
				this.model,
				new PageList({
					fetchCollection: (offset, limit) => {
						// Update URL with new page nr.
						this.module.self.setRoute(this.type.key, {
							pageNr: Math.floor(offset / itemsPerPage),
							releaseId: this.model.release?.id,
						});
						return this.module.api.get(`control.overseer.releases.${this.type.key}?offset=${offset}&limit=${limit}`);
					},
					componentFactory: (m) => new RouteReleasesReleaseBadge(this.module, this.model, m, this.type),
					itemName: l10n.l('routeReleases.release', "Release"),
					placeholder: l10n.l('routeReleases.disclaimer1', "There are currently no releases. Create a new release by clicking Create release."),
					page: this.model.pageNr,
					limit: itemsPerPage,
					className: 'routereleases-releases--list',
					listSubClassName: () => 'routereleases-releases--listitem',
				}),
				(m, c) => {
					if (m.release == this.release) {
						c.setPage(m.pageNr || 0);
					}
				},
			)),

		]));

		return this.elem.render(el);
	}

	unrender() {
		if (this.elem) {
			this.elem.unrender();
			this.elem = null;
		}
	}
}

export default RouteReleasesReleases;
