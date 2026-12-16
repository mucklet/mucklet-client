import { Elem, Txt } from 'modapp-base-component';
import { ModelComponent } from 'modapp-resource-component';
import Collapser from 'components/Collapser';
import FAIcon from 'components/FAIcon';
import l10n from 'modapp-l10n';
import { getProjectState } from 'utils/projectStates';
import ModelCollapser from 'components/ModelCollapser';
import errToL10n from 'utils/errToL10n';
import taskRunDone from 'utils/taskRunDone';

const callRealmMethods = {
	up: {
		method: 'up',
		btnTxt: l10n.l('overseerRealmSettings.realmUp', "Realm Up"),
		btnIcon: 'play',
		btnClass: 'primary',
		error: {
			title: l10n.l('overseerRealmSettings.realmUpFailed', "Realm Up Failed"),
			body: l10n.l('overseerRealmSettings.realmUpFailedBody', "An error occurrent on Realm Up:"),
		},
		success: {
			title: l10n.l('overseerRealmSettings.realmUp', "Realm Up"),
			body: l10n.l('overseerRealmSettings.realmUpFailedBody', "Realm Up completed successfully."),
		},
	},
	stop: {
		method: 'stop',
		btnTxt: l10n.l('overseerRealmSettings.realmStop', "Realm Stop"),
		btnIcon: 'pause',
		btnClass: 'secondary',
		error: {
			title: l10n.l('overseerRealmSettings.realmStopFailed', "Realm Stop Failed"),
			body: l10n.l('overseerRealmSettings.realmStopFailedBody', "An error occurrent on Realm Stop:"),
		},
		success: {
			title: l10n.l('overseerRealmSettings.realmStop', "Realm Stop"),
			body: l10n.l('overseerRealmSettings.realmStopCompletedBody', "Realm Stop completed successfully."),
		},
	},
	down: {
		method: 'down',
		btnTxt: l10n.l('overseerRealmSettings.realmDown', "Realm Down"),
		btnIcon: 'stop',
		btnClass: 'warning',
		error: {
			title: l10n.l('overseerRealmSettings.realmDownFailed', "Realm Down Failed"),
			body: l10n.l('overseerRealmSettings.realmDownFailedBody', "An error occurrent on Realm Down:"),
		},
		success: {
			title: l10n.l('overseerRealmSettings.realmDown', "Realm Down"),
			body: l10n.l('overseerRealmSettings.realmDownCompletedBody', "Realm Down completed successfully."),
		},
	},
	maintainDb: {
		method: 'maintainDb',
		btnTxt: l10n.l('overseerRealmSettings.realmMaintain', "Maintain"),
		btnIcon: 'database',
		btnClass: 'warning',
		error: {
			title: l10n.l('overseerRealmSettings.realmMaintenanceFailed', "Realm Maintenance Failed"),
			body: l10n.l('overseerRealmSettings.realmMaintenanceFailedBody', "An error occurrent on Realm Maintenance:"),
		},
		success: {
			title: l10n.l('overseerRealmSettings.realmMaintenance', "Realm Maintenance"),
			body: l10n.l('overseerRealmSettings.realmMaintenanceCompletedBody', "Realm Maintenance completed successfully."),
		},
	},
};

const callRealmMethodList = [
	callRealmMethods.up,
	callRealmMethods.stop,
	callRealmMethods.down,
];

/**
 * OverseerRealmSettingsActions draws the overseer edit form top section for a realm.
 */
class OverseerRealmSettingsActions {
	constructor(module, realm) {
		this.module = module;
		this.realm = realm;
	}

	render(el) {
		let updateCollapser = new Collapser();

		this.elem = new Elem(n => n.elem('div', { className: 'overseerrealmsettings-actions common--sectionpadding' }, [

			// Update required
			n.component(new ModelComponent(
				this.realm,
				new ModelComponent(
					null,
					updateCollapser,
					(m, c, change) => change && this._setUpdateCollapser(updateCollapser),
				),
				(m, c, change) => {
					c.setModel(m.composition);
					this._setUpdateCollapser(updateCollapser);
				},
			)),

			// Node realm action buttons
			n.component(new ModelCollapser(this.realm, [{
				condition: m => m.type == 'node',
				factory: m => new Elem(n => n.elem('div', { className: 'flex-row m pad16' }, [

					// Realm up/stop/down
					...(callRealmMethodList.map(o => n.elem('div', { className: 'flex-auto' }, [
						n.component(new ModelComponent(
							this.realm,
							new Elem(n => n.elem('button', {
								className: 'btn small icon-left common--btnwidth ' + o.btnClass,
								events: {
									click: () => this._callRealm(o.method),
								},
							}, [
								n.component(new FAIcon(o.btnIcon)),
								n.component(new Txt(o.btnTxt)),
							])),
							(m, c) => {
								let state = getProjectState(m);
								c.setProperty('disabled', state.transitional || m.taskRun ? 'disabled' : null);
							},
						)),
					]))),

					// Upgrade button
					n.elem('div', { className: 'flex-auto' }, [
						// Realm upgrade
						n.component(this.module.realmUpgrade.newButton(this.realm, {
							size: 'small',
						})),
					]),

					// Maintain Database button
					n.elem('div', { className: 'flex-1 flex-row flex-justify-content-end' }, [
						n.component(new ModelComponent(
							this.realm,
							new Elem(n => n.elem('button', {
								className: 'iconbtn small',
								events: {
									click: () => this.module.confirm.open(
										() => this._callRealm('maintainDb'),
										{
											title: l10n.l('overseerRealmSettings.confirmMaintenance', "Confirm database maintenance"),
											body: new Elem(n => n.elem('div', [
												n.component(new Txt(l10n.l('overseerRealmSettings.confirmMaintenanceBody', "Do you really wish run database maintenance?"), { tagName: 'p' })),
												n.elem('p', { className: 'dialog--error' }, [
													n.component(new FAIcon('exclamation-triangle')),
													n.html("&nbsp;&nbsp;"),
													n.component(new Txt(l10n.l('overseerRealmSettings.confirmMaintenanceWarning', "The players may experience some disruption."))),
												]),
											])),
											confirm: l10n.l('overseerRealmSettings.runMaintenance', "Run maintenance"),
										},
									),
								},
							}, [
								n.component(new FAIcon('database')),
							])),
							(m, c) => {
								let state = getProjectState(m);
								c.setProperty('disabled', state.transitional || m.taskRun ? 'disabled' : null);
							},
						)),
					]),
				])),
			}])),

			// Manual realm action buttons
			n.component(new ModelCollapser(this.realm, [{
				condition: m => m.type == 'manual',
				factory: m => new Elem(n => n.elem('div', { className: 'flex-row m pad16' }, [
					// Set Online
					n.elem('div', { className: 'flex-auto' }, [
						n.component(new ModelComponent(
							this.realm,
							new Elem(n => n.elem('button', {
								className: 'btn primary small common--btnwidth',
								events: {
									click: () => this._callRealm('set', { state: 'online' }),
								},
							}, [
								n.component(new FAIcon('play')),
								n.component(new Txt(l10n.l('overseerRealmSettings.setOnline', "Set Online"))),
							])),
							(m, c) => c.setProperty('disabled', m.state == 'online' ? 'disabled' : null),
						)),
					]),

					// Set Offline
					n.elem('div', { className: 'flex-auto' }, [
						n.component(new ModelComponent(
							this.realm,
							new Elem(n => n.elem('button', {
								className: 'btn warning small common--btnwidth',
								events: {
									click: () => this._callRealm('set', { state: 'offline' }),
								},
							}, [
								n.component(new FAIcon('stop')),
								n.component(new Txt(l10n.l('overseerRealmSettings.setOffline', "Set Offline"))),
							])),
							(m, c) => c.setProperty('disabled', m.state == 'offline' ? 'disabled' : null),
						)),
					]),
				])),
			}])),

			// Containers
			n.component(new ModelCollapser(this.realm, [{
				condition: m => m.containers,
				factory: m => this.module.nodeContainers.newNodeContainers(m.containers, {
					className: 'overseerrealmsettings-actions--containers',
				}),
			}])),

		]));

		return this.elem.render(el);
	}

	unrender() {
		if (this.elem) {
			this.elem.unrender();
			this.elem = null;
		}
	}

	_callRealm(method, params) {
		this.module.api.call(`control.overseer.realm.${this.realm.id}`, method, params)
			.then((taskRun) => {
				let o = callRealmMethods[method];
				// Only give toaster feedback for up, down, and stop calls.
				if (!o) {
					return;
				}

				taskRunDone(taskRun, (m) => {
					if (taskRun.error) {
						this.module.toaster.open({
							title: o.error.title,
							content: new Elem(n => n.elem('div', [
								n.component(new Txt(o.error.body, { tagName: 'p' })),
								n.component(new Txt(errToL10n(taskRun.error), { tagName: 'p', className: 'common--font-small common--pre-wrap' })),
							])),
							closeOn: 'click',
							type: 'warn',
						});
					} else {
						this.module.toaster.open({
							title: o.success.title,
							content: new Txt(o.success.body),
							closeOn: 'click',
							type: 'success',
							autoclose: true,
						});
					}
				});
			})
			.catch(err => this.module.toaster.openError(err));
	}

	_setUpdateCollapser(collapser) {
		let show = this.realm.state != 'offline' &&
			this.realm.type == 'node' &&
			this.realm.composition &&
			this.realm.composition.configHash != this.realm.configHash;

		collapser.setComponent(show
			? collapser.getComponent() || new Txt(l10n.l('routeRealms.updateRequired', "Update required"), { className: 'overseerrealmsettings-actions--updaterequired' })
			: null,
		);
	}
}

export default OverseerRealmSettingsActions;
