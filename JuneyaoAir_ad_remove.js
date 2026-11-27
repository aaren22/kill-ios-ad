/********************************
 * JuneyaoAir Remove Ads - v1.0 (Loon)
 *
 * 脚本逻辑来源：zirawell/R-Store 的 juneyaoair.js（已本地化收录，
 * 原脚本托管于第三方仓库，URL 失效则插件失效，本地化后由本仓库版本控制）。
 * 规则来源：zirawell/R-Store 的 juneyaoair.snippet（QuanX 格式，已转换为 Loon 格式）。
 *
 * 适配：
 * 1) getPictureList：过滤 POSITION_POP（首页弹窗）、FLOATING（首页悬浮窗）、
 *    POSITION_TRIP_HOT（行程底部广告）、POSITION_MY_ADD（我的页中间横幅广告）。
 * 2) shopping.juneyaoair.com/mobile/shop/mobile/app：index_pop_wap_enable 置 false，
 *    关闭商城首页弹窗（原 QuanX 规则为 response-body 文本替换，此处改由脚本处理）。
 *
 * 解析失败时原样返回，不影响 App 正常使用。
 ********************************/

const url = $request.url;

if (!$response.body) $done({});

let body = $response.body;

try {
  if (url.includes("getPictureList")) {
    const adLocations = [
      "POSITION_POP", // 首页弹窗
      "FLOATING", // 首页悬浮窗
      "POSITION_TRIP_HOT", // 行程底部广告
      "POSITION_MY_ADD" // 我的页中间横幅广告
    ];

    let obj = JSON.parse(body);

    if (obj?.objData?.length > 0) {
      obj.objData = obj.objData.filter(
        item => !adLocations.some(loc => item?.picLocation?.includes(loc))
      );
    }

    body = JSON.stringify(obj);
  } else {
    // 商城首页弹窗开关：true -> false；JSON 解析失败则退回文本替换
    try {
      let obj = JSON.parse(body);
      if (obj && typeof obj === "object" && "index_pop_wap_enable" in obj) {
        obj.index_pop_wap_enable = false;
        body = JSON.stringify(obj);
      } else {
        body = body.replace(
          /"index_pop_wap_enable"\s*:\s*true/g,
          '"index_pop_wap_enable":false'
        );
      }
    } catch (e) {
      body = body.replace(
        /"index_pop_wap_enable"\s*:\s*true/g,
        '"index_pop_wap_enable":false'
      );
    }
  }
} catch (e) {
  // 解析失败：原样返回，不拦截
}

$done({ body });
