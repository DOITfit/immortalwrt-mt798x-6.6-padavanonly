'use strict';
'require form';
'require uci';
'require view';
'require network';

return view.extend({
	load: function() {
		return Promise.all([
			uci.load('connlimit'),
			network.getHostHints()
		]);
	},

	render: function(data) {
		var m, s, o;

		m = new form.Map('connlimit', '连接数限制',
			'按设备限制并发连接数。IPv4 填 IP 地址；IPv6 请填 MAC 地址（IPv6 地址会变，按 MAC 限制最稳）。');

		s = m.section(form.NamedSection, 'config', 'connlimit', '全局');
		s.anonymous = false;

		o = s.option(form.Flag, 'enabled', '启用');
		o.default = o.disabled;
		o.rmempty = false;

		s = m.section(form.TableSection, 'device', '设备规则');
		s.addremove = true;
		s.anonymous = true;
		s.sortable = true;

		o = s.option(form.Flag, 'enabled', '启用');
		o.default = o.enabled;

		o = s.option(form.Value, 'addr', '设备地址（IP 或 MAC）');
		o.placeholder = '192.168.1.100 或 aa:bb:cc:dd:ee:ff';
		o.rmempty = false;
		var hosts = data[1]?.hosts || {};
		Object.keys(hosts).forEach(function(mac) {
			var hint = hosts[mac].name || L.toArray(hosts[mac].ipaddrs || hosts[mac].ipv4)[0];
			var label = hint ? '%s (%s)'.format(mac, hint) : mac;
			o.value(mac, label);
			L.toArray(hosts[mac].ipaddrs || hosts[mac].ipv4).forEach(function(ip) {
				if (ip)
					o.value(ip, hint ? '%s (%s)'.format(ip, hint) : ip);
			});
		});

		o = s.option(form.Value, 'maxconn', '最大连接数');
		o.datatype = 'uinteger';
		o.default = '200';
		o.rmempty = false;

		o = s.option(form.Value, 'comment', '备注');
		o.rmempty = true;

		return m.render();
	}
});
