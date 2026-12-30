import PageEditLfrp from './PageEditLfrp';

jest.mock('utils/compareSortOrder', () => ({}), { virtual: true });
jest.mock('components/FAIcon', () => ({}), { virtual: true });
jest.mock('./PageEditLfrpComponent', () => ({}));
jest.mock('./pageEditLfrp.scss', () => ({}));

describe('LFRP tool', () => {
	it('only offers editing on the controlled character if the player owns it', () => {
		let player = { ownsChar: id => id == 'own' };
		let pageChar = { addTool: jest.fn() };
		new PageEditLfrp({ require: (names, init) => init({ player, pageChar }) });
		let { filter } = pageChar.addTool.mock.calls[0][0];
		let own = { id: 'own' };
		let other = { id: 'other' };
		let puppeteer = { id: 'puppeteer' };

		expect(filter(own, own)).toBe(true);
		expect(filter({ ...own, puppeteer }, own)).toBe(true);
		expect(filter({ ...other, puppeteer }, other)).toBe(false);
		expect(filter(other, own)).toBe(false);
	});
});
