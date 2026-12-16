import { Elem, Txt } from 'modapp-base-component';
import { ModelComponent } from 'modapp-resource-component';
import l10n from 'modapp-l10n';
import PageHeader from 'components/PageHeader';
import FAIcon from 'components/FAIcon';
import PageList from 'components/PageList';
import RouteClientsClientBadge from './RouteClientsClientBadge';

const itemsPerPage = 20;

/**
 * RouteClientsClients draws a list of client badge components.
 */
class RouteClientsClients {
	constructor(module, model, clients, user) {
		this.module = module;
		this.model = model;
		this.clients = clients;
		this.user = user;
	}

	render(el) {
		this.elem = new Elem(n => n.elem('div', { className: 'routeclients-clients' }, [

			// Header
			n.elem('div', { className: 'flex-row flex-end' }, [
				n.component(new PageHeader(l10n.l('routeClients.clientReleases', "Client releases"), "", { className: 'flex-1' })),
				n.elem('div', { className: 'flex-col' }, [
					n.elem('button', {
						className: 'btn fa small',
						events: {
							click: (c, ev) => {
								ev.stopPropagation();
								this.module.dialogCreateClient.open({
									onCreate: client => this.module.self.setRoute({
										clientId: client.id,
									}),
								});
							},
						},
					}, [
						n.component(new FAIcon('plus')),
						n.component(new Txt(l10n.l('routeClients.createClient', "Create client"))),
					]),
				]),
			]),

			// Divider
			n.elem('div', { className: 'common--hr' }),

			// Clients
			n.component(new ModelComponent(
				this.model,
				new PageList({
					fetchCollection: (offset, limit) => {
						// Update URL with new page nr.
						this.module.self.setRoute({
							pageNr: Math.floor(offset / itemsPerPage),
							clientId: this.model.client?.id,
						});
						return this.module.api.get(`control.overseer.clients?offset=${offset}&limit=${limit}`);
					},
					componentFactory: (m) => new RouteClientsClientBadge(this.module, this.model, m),
					itemName: l10n.l('routeClients.client', "Client"),
					placeholder: l10n.l('routeClients.noClientsDisclaimer', "There are currently no clients registered."),
					page: this.model.pageNr,
					limit: itemsPerPage,
					className: 'routeclients-clients--list',
					listSubClassName: () => 'routeclients-clients--listitem',
				}),
				(m, c) => {
					if (m.client == this.client) {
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

export default RouteClientsClients;
