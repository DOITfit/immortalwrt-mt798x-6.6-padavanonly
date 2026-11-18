include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI support for per-device connection limit
LUCI_DEPENDS:=+iptables +iptables-mod-conntrack-extra
PKG_NAME:=luci-app-connlimit

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
