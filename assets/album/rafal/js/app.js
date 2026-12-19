require('bootstrap/dist/css/bootstrap.css');
require('baguettebox.js/dist/baguetteBox.css');
require('@fortawesome/fontawesome-free/css/all.css');
require('fontsource-open-sans/latin-ext.css');
require('../../common/scss/footer.scss');
require('../scss/app.scss');

const baguetteBox = require('baguettebox.js');
global.baguetteBox = baguetteBox;

const timeAgo = require('timeago.js/lib/full');
global.timeAgo = timeAgo;

require('./slideshow');
require('./scroll_arrows');
require('./scroll_to_title');

console.log('Hello Webpack Encore! Edit me in assets/rafal/js/app.js');
