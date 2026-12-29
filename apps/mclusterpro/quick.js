'use strict';
// GPL-3.0-or-later. Fast path for a single resident theme only.
function gate(client) {
  const layers = new Map();
  let hidden = false;
  const send = client.set.bind(client);
  const drop = client.drop.bind(client);
  ['image','effect','text'].forEach(kind => {
    const make = client[kind].bind(client);
    client[kind] = opts => {
      const visible = opts.visible === undefined || !!opts.visible;
      const ref = make(hidden ? Object.assign({},opts,{visible:0}) : opts);
      if (ref) layers.set(ref,visible);
      return ref;
    };
  });
  client.drop = ref => { layers.delete(ref); return drop(ref); };
  client.set = (ref,opts) => {
    if (layers.has(ref) && opts.visible !== undefined) {
      layers.set(ref,!!opts.visible);
      if (hidden) opts = Object.assign({},opts,{visible:0});
    }
    return send(ref,opts);
  };
  return hide => {
    if (hidden === hide) return;
    hidden = hide;
    layers.forEach((visible,ref) => { if (visible) send(ref,{visible:hide ? 0 : 1}); });
  };
}
function decide(settings,mode,key) {
  if (key !== 'm-setup-clean' || settings.get('quickSport') !== 'on') return null;
  const sport = mode === 'SPORT' || mode === 'SPORT_PLUS';
  const opt = settings.get(mode === 'SPORT_PLUS' ? 'modeThemeSportPlus' : 'modeThemeSport');
  const factory = !sport || (opt !== 'theme' && opt !== key);
  return {key:factory ? null : key, mode, factory, from:'mode'};
}
module.exports = {gate,decide};
