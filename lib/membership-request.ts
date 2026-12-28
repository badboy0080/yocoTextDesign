// Next 会把开发服务器的 127.0.0.1 归一为 localhost。用浏览器实际访问的 Host 比对来源。
// 线上经反向代理转发，始终只接受 HTTPS；不信任客户端传来的转发主机。
export function validMembershipRequest(request: Request) {
  const host = request.headers.get("host");
  if (!host || request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return false;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
  const protocol = local ? new URL(request.url).protocol : "https:";
  return request.headers.get("origin") === protocol + "//" + host;
}
