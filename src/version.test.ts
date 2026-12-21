import app from '../app.json';
import pkg from '../package.json';

test('a versão do app.json acompanha a do package.json', () => {
  expect(app.expo.version).toBe(pkg.version);
});
