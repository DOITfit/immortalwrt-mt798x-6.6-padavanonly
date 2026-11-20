'use strict';
'require form';
'require uci';
'require fs';
'require view';

return view.extend({
	load: function() {
		return Promise.all([
			uci.load('mtkhqos'),
			fs.read('/proc/device-tree/soc/ethernet@15100000/compatible').catch(function() { return ''; })
		]);
	},

	render: function(data) {
		var m, s, o;
		var soc = String(uci.get('mtkhqos', 'global', 'soc') || uci.get('mtkhqos', '@global[0]', 'soc') || '').toLowerCase();
		var compat = String(data[1] || '').toLowerCase();
		var is7981, is7986;
		if (soc) {
			is7981 = (soc === 'mt7981');
			is7986 = (soc === 'mt7986');
		} else {
			is7981 = compat.indexOf('mt7981') >= 0;
			is7986 = compat.indexOf('mt7986') >= 0;
		}
		if (!is7981 && !is7986) is7986 = true; /* 未知平台按 MT7986 处理 */

		m = new form.Map('mtkhqos', 'QoS 高级设置',
			'HQoS 队列与调度器配置（保存并应用后 mtkhqos 会自动重启生效）。'
			+ ' 当前平台：' + (is7981 ? 'MT7981（16 队列 / 2 调度器）' : 'MT7986（64 队列 / 4 调度器）'));

		s = m.section(form.TypedSection, 'global', '全局与调度器');
		s.anonymous = true;
		s.addremove = false;

		o = s.option(form.Flag, 'hnat', '启用 HNAT');
		o.default = '1';
		o.rmempty = false;

		o = s.option(form.Flag, 'hqos', '启用 HQoS');
		o.default = '0';
		o.rmempty = false;

		o = s.option(form.Value, 'txq_num', 'TX 队列数量');
		o.datatype = is7981 ? 'range(1,16)' : 'range(1,64)';
		o.default = '16';
		o.rmempty = false;

		o = s.option(form.Flag, 'sch0_enable', '启用调度器 0');
		o.default = '0';

		o = s.option(form.ListValue, 'sch0_mode', '调度器 0 模式');
		o.value('0', 'WRR 加权轮询');
		o.value('1', 'SP 严格优先级');
		o.default = '0';

		o = s.option(form.Value, 'sch0_bw', '调度器 0 带宽 (Kbps)');
		o.datatype = 'uinteger';
		o.default = '1000000';

		o = s.option(form.Flag, 'sch1_enable', '启用调度器 1');
		o.default = '0';

		o = s.option(form.ListValue, 'sch1_mode', '调度器 1 模式');
		o.value('0', 'WRR 加权轮询');
		o.value('1', 'SP 严格优先级');
		o.default = '0';

		o = s.option(form.Value, 'sch1_bw', '调度器 1 带宽 (Kbps)');
		o.datatype = 'uinteger';
		o.default = '1000000';

		if (is7986) {
			o = s.option(form.Flag, 'sch2_enable', '启用调度器 2');
			o.default = '0';

			o = s.option(form.ListValue, 'sch2_mode', '调度器 2 模式');
			o.value('0', 'WRR 加权轮询');
			o.value('1', 'SP 严格优先级');
			o.default = '0';

			o = s.option(form.Value, 'sch2_bw', '调度器 2 带宽 (Kbps)');
			o.datatype = 'uinteger';
			o.default = '1000000';

			o = s.option(form.Flag, 'sch3_enable', '启用调度器 3');
			o.default = '0';

			o = s.option(form.ListValue, 'sch3_mode', '调度器 3 模式');
			o.value('0', 'WRR 加权轮询');
			o.value('1', 'SP 严格优先级');
			o.default = '0';

			o = s.option(form.Value, 'sch3_bw', '调度器 3 带宽 (Kbps)');
			o.datatype = 'uinteger';
			o.default = '1000000';
		}

		s = m.section(form.TableSection, 'queue', '队列配置');
		s.addremove = true;
		s.anonymous = true;
		s.sortable = true;

		o = s.option(form.Value, 'id', '队列 ID');
		o.datatype = is7981 ? 'range(0,15)' : 'range(0,63)';
		o.rmempty = false;

		o = s.option(form.Value, 'minrate', '最小速率 (%)');
		o.datatype = 'range(0,100)';
		o.default = '30';

		o = s.option(form.Value, 'maxrate', '最大速率 (%)');
		o.datatype = 'range(0,100)';
		o.default = '100';

		o = s.option(form.Value, 'weight', '权重');
		o.datatype = 'uinteger';
		o.default = '4';

		o = s.option(form.Value, 'resv', '保留缓冲');
		o.datatype = 'uinteger';
		o.default = '4';

		return m.render();
	}
});
