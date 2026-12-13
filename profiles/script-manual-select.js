// 通用扩展脚本：关闭策略组的自动切换
//
// 把订阅中 url-test / fallback / load-balance 类型的策略组改造成手动 select，
// 保留该组原有的节点列表，只是不再自动测速切换。
// 不硬编码任何节点名、订阅名或服务器信息，换任何订阅都可直接复用。
//
// 同步目标: <dataDir>/profiles/script-manual-select.js
// 在 profiles.yaml 中作为 current 订阅的 option.script 绑定（值为 item 的 uid）

// Define main function (script entry)

function main(config, profileName) {
  var AUTO_TYPES = ["url-test", "fallback", "load-balance"];
  var DROP_KEYS = [
    "url",
    "interval",
    "tolerance",
    "lazy",
    "timeout",
    "max-failed-times",
    "expected-status",
    "strategy"
  ];

  if (!config || !Array.isArray(config["proxy-groups"])) return config;

  config["proxy-groups"] = config["proxy-groups"].map(function (group) {
    if (!group || AUTO_TYPES.indexOf(group.type) === -1) return group;

    var manual = {};
    Object.keys(group).forEach(function (key) {
      if (DROP_KEYS.indexOf(key) === -1) manual[key] = group[key];
    });
    manual.type = "select";
    return manual;
  });

  return config;
}
