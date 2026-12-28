// ==UserScript==
// @name                Pixiv Previewer Plus
// @name:ja             Pixiv Previewer Plus
// @name:ru             Pixiv Previewer Plus
// @name:zh-CN          Pixiv Previewer Plus
// @name:zh-TW          Pixiv Previewer Plus
// @namespace           https://github.com/LightlyFloat/pixiv-previewer-plus
// @version             4.1.0
// @description         显示预览图（支持单图，多图，动图）；动图压缩包下载；搜索页按热门度（收藏数）排序并显示收藏数。Plus 版本将收藏数排序扩展至用户页与收藏页，覆盖插画漫画与小说，六种页面与内容组合各有独立的排序设置；不排序时也在搜索页、关注页、发现页、用户页、大家的新作品页、收藏页与作品页相关推荐的缩略图上显示收藏数，并可在不排序时按收藏数隐藏当前页的低收藏作品。设置可导出为文件，并导入到其他浏览器。
// @description:en     Display preview images (support single image, multiple images, moving images); Download animation(.zip); Sorting the search page by favorite count(and display it). Plus extends sorting to user and bookmark pages (illustrations/manga, novels; six setting groups). Without sorting, shows favorite counts on thumbnails of search, following, discovery, user, new works, bookmark and recommendation pages, can hide works below a set count on this page. Settings export/import.
// @description:ja      プレビュー画像の表示（単一画像、複数画像、動画のサポート）; アニメーションのダウンロード（.zip）; お気に入りの数で検索ページをソートします（そして表示します）。Plus 版はお気に入り数による並べ替えをユーザーページとブックマークページに拡張し、イラスト・漫画と小説の両方に対応、6 つのページと作品種別の組み合わせごとに独立したソート設定を備えます。ソートしない場合も、検索・フォロー・発見・ユーザー・新着・ブックマークの各ページと作品ページのおすすめのサムネイルにお気に入り数を表示し、ソートしない場合も現在のページのお気に入り数が少ない作品を非表示にできます。設定はファイルにエクスポートし、別のブラウザにインポートできます。
// @description:zh-TW  顯示預覽圖像（支持單幅圖像，多幅圖像，運動圖像）； 下載動畫（.zip）; 按收藏夾數對搜索頁進行排序（並顯示）。Plus 版本將收藏數排序擴展至使用者頁與收藏頁，涵蓋插畫漫畫與小說，六種頁面與內容組合各有獨立的排序設定；不排序時也在搜尋頁、關注頁、發現頁、使用者頁、大家的新作品頁、收藏頁與作品頁相關推薦的縮圖上顯示收藏數，並可在不排序時按收藏數隱藏當前頁的低收藏作品。設定可匯出為檔案，並匯入到其他瀏覽器。
// @description:ru     Отображение превью изображений (одиночных, множественных и анимированных); Скачивание анимаций (.zip); Сортировка страницы поиска по количеству добавлений в закладки. Plus: сортировка на страницах пользователей и закладок для иллюстраций, манги, новелл, шесть наборов настроек; без сортировки число закладок видно на миниатюрах поиска, подписок, обзора, пользователей, новых работ, закладок и рекомендаций, работы ниже порога на странице можно скрыть. Экспорт и импорт настроек.
// @author              Ocrosoft, lfloat
// @match               *://www.pixiv.net/*
// @grant               unsafeWindow
// @grant               GM.xmlHttpRequest
// @grant               GM_xmlhttpRequest
// @license             GPLv3
// @homepageURL         https://github.com/LightlyFloat/pixiv-previewer-plus
// @supportURL          https://github.com/LightlyFloat/pixiv-previewer-plus/issues
// @icon                https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=32&url=https://www.pixiv.net
// @icon64              https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=64&url=https://www.pixiv.net
// @require             https://update.greasyfork.org/scripts/515994/1478507/gh_2215_make_GM_xhr_more_parallel_again.js
// @require             https://openuserjs.org/src/libs/sizzle/GM_config.js
// ==/UserScript==

/*
 * Pixiv Previewer Plus 是 Pixiv Previewer 的衍生作品。
 *
 * 上游项目：Pixiv Previewer，作者 Ocrosoft
 * 上游仓库：https://github.com/Ocrosoft/PixivPreviewer
 * 基线版本：3.8.7
 * 基线获取日期：2026-09-29
 * 基线来源：https://raw.githubusercontent.com/Ocrosoft/PixivPreviewer/master/pixiv%20previewer.user.js
 * 本文件修改日期：2026-12-29
 * 发布渠道：Greasy Fork 未列出脚本，经发布仓库 https://github.com/LightlyFloat/pixiv-previewer-plus 以 webhook 同步
 *
 * Pixiv Previewer Plus 独立按主版本号、次版本号和修订号发布，当前版本见 @version。
 * 相对上游 3.8.7 的功能改动如下，其余代码与上游一致：
 * - 界面内显示名称改为 Pixiv Previewer Plus，含设置面板标题与安装欢迎页标题
 * - 取回作品收藏数时补上 HTTP 状态码判定，对 429、5xx 与网络层失败退避重试，并发自适应下调，
 *   并在彻底取不到时标记为未知而非置 0，避免高收藏作品被收藏数筛选静默剔除
 * - 插画漫画排序扩展到用户主页、用户页的 artworks、illustrations、manga 子标签及其标签筛选、
 *   收藏页的插画漫画子标签，
 *   页面判定拆分为用户页、用户页小说、收藏页插画漫画、收藏页小说四个互斥的页面类型
 * - 排序加载提示的元素 id 改为 pp-loading 与 pp-progress，避免与页面自带的同名 id 冲突
 * - 排序加载提示的进度文字改用 pixiv 主题变量 --charcoal-text1 着色，随 pixiv 的亮色与暗色主题切换，
 *   不再继承页面正文颜色，避免其他脚本改写正文颜色后在暗色背景上难以辨认
 * - 用户页与收藏页排序重建列表后，覆盖 pixiv 对网格中靠后卡片的隐藏规则（收藏页与用户页标签自第 61 张起，
 *   用户主页自第 25 张起），使排序结果全部显示
 * - 排序设置拆分为搜索页、用户页、收藏页与插画漫画、小说两类内容组合的六组独立配置，
 *   上游的两组设置在升级时迁移到搜索页的两组
 * - 小说排序扩展到用户页的小说子标签与收藏页的小说子标签
 * - 不依赖排序的收藏数徽章，在搜索页、关注页、发现页、用户页、大家的新作品页、收藏页与
 *   作品页相关推荐的缩略图上显示收藏数，结果按有效期缓存
 * - 修正上游「重置设置」按钮的确认判断，原逻辑在点取消时清空全部设置
 * - jQuery 的 CDN 回退改为以 load 与 error 事件判定，取代固定等待 100 毫秒的做法，
 *   消除正常网络下也会烧完全部 CDN 并报错退出的问题
 * - jQuery 回退地址中有一个域名不在 Greasy Fork 允许的外部代码来源内，且在 2024 年 polyfill.io 供应链攻击的
 *   调查中被列为曾投放恶意脚本的域名，该地址改为 cdnjs.cloudflare.com 上的同版本文件
 * - 首次安装与升级提示中的反馈与详情链接改指本项目的发布仓库，不再指向上游的 Greasy Fork 页面；
 *   头部增加 @homepageURL 与 @supportURL
 * - 排序加载提示内增加停止排序，排序完成后的排序方式按钮旁增加取消排序，两者把当前页面所属分组的
 *   启用排序写为关闭并刷新页面；该分组关闭时在作品网格之前显示开始排序栏，
 *   可就地修改统计页数、最低收藏数与标签、用户筛选后开启排序
 * - 小说的三个排序分组增加隐藏指定标签与隐藏指定用户，语义同插画漫画，开始排序栏的小说页同步增加这四项
 * - 屏蔽作者时，UID 可用空格、顿号、中英文逗号或竖线分隔。离开输入框或提交时统一为竖线。
 * - 收藏数筛选独立于排序：搜索页、用户页、收藏页的分组未启用排序且收藏数设定值大于 0 时，
 *   仅隐藏当前页中收藏数低于设定值的作品，不补位、不翻页；插画漫画沿用收藏数徽章的逐件取数与缓存，
 *   小说只请求当前页对应的列表接口
 * - 设置面板增加导出设置与导入设置：导出已保存的设置为带格式标识与结构版本的 JSON 文件，
 *   导入时先整体校验再统一写入，不合法的文件不改动任何设置；缓存不随之迁移
 * - 小说排序卡片限制简介和标签高度，修正链接、阅读时长、跨列溢出与筛空后加载不结束的问题
 * - 多页排序对挂起请求设置超时并有限重试，异常时恢复列表，避免重复启动
 * - 页数旁估算作品数量，收藏数上下限、标签、用户和 AI 条件按分组应用或取消，显示命中数和去重合计
 * - 点击“开始排序”或“更新结果”后，收藏分组和筛选条件一起生效。分组后可独立更新每组作品。
 * - 各列表按当前页和可访问的末页提供快捷页数。搜索页和收藏页另有 20 和 30 页选项。
 *
 * 本文件依 GNU General Public License v3 授权，与上游保持相同的授权条款。
 * 授权全文见本项目仓库根目录的 LICENSE 文件，或 https://www.gnu.org/licenses/gpl-3.0.txt
 * This file is a modified version of Pixiv Previewer by Ocrosoft and is distributed
 * under the same license, the GNU General Public License v3.
 *
 * 通过 @require 引入的外部依赖：
 * - gh_2215_make_GM_xhr_more_parallel_again.js，作者 Tampermonkey，
 *   用于恢复 GM_xmlhttpRequest 在 Chrome MV3 下的并发请求能力。
 * - GM_config.js，版权归 GM_config Contributors，依 GNU Lesser General Public License
 *   3.0 或更高版本授权，提供设置面板的实现。
 */

// https://greasyfork.org/zh-CN/scripts/417761-ilog
function ILog() {
    this.prefix = '';

    this.v = function (value) {
        if (level <= this.LogLevel.Verbose) {
            console.log(this.prefix + value);
        }
    }

    this.i = function (info) {
        if (level <= this.LogLevel.Info) {
            console.info(this.prefix + info);
        }
    }

    this.w = function (warning) {
        if (level <= this.LogLevel.Warning) {
            console.warn(this.prefix + warning);
        }
    }

    this.e = function (error) {
        if (level <= this.LogLevel.Error) {
            console.error(this.prefix + error);
        }
    }

    this.d = function (element) {
        if (level <= this.LogLevel.Verbose) {
            console.log(element);
        }
    }

    this.setLogLevel = function (logLevel) {
        level = logLevel;
    }

    this.LogLevel = {
        Verbose: 0,
        Info: 1,
        Warning: 2,
        Error: 3,
    };

    let level = this.LogLevel.Warning;
}
var iLog = new ILog();

var GM__xmlHttpRequest;
if ("undefined" != typeof (GM_xmlhttpRequest)) {
    GM__xmlHttpRequest = GM_xmlhttpRequest;
} else {
    GM__xmlHttpRequest = GM.xmlHttpRequest;
}

//
// Required for iOS <6, where Blob URLs are not available. This is slow...
// Source: https://gist.github.com/jonleighton/958841
function base64ArrayBuffer(arrayBuffer, off, byteLength) {
    var base64 = '';
    var encodings = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var bytes = new Uint8Array(arrayBuffer);
    var byteRemainder = byteLength % 3;
    var mainLength = off + byteLength - byteRemainder;
    var a, b, c, d;
    var chunk;
    // Main loop deals with bytes in chunks of 3
    for (var i = off; i < mainLength; i = i + 3) {
        // Combine the three bytes into a single integer
        chunk = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];

        // Use bitmasks to extract 6-bit segments from the triplet
        a = (chunk & 16515072) >> 18; // 16515072 = (2^6 - 1) << 18
        b = (chunk & 258048) >> 12; // 258048   = (2^6 - 1) << 12
        c = (chunk & 4032) >> 6; // 4032     = (2^6 - 1) << 6
        d = chunk & 63;               // 63       = 2^6 - 1

        // Convert the raw binary segments to the appropriate ASCII encoding
        base64 += encodings[a] + encodings[b] + encodings[c] + encodings[d];
    }

    // Deal with the remaining bytes and padding
    if (byteRemainder == 1) {
        chunk = bytes[mainLength];

        a = (chunk & 252) >> 2; // 252 = (2^6 - 1) << 2

        // Set the 4 least significant bits to zero
        b = (chunk & 3) << 4; // 3   = 2^2 - 1

        base64 += encodings[a] + encodings[b] + '==';
    } else if (byteRemainder == 2) {
        chunk = (bytes[mainLength] << 8) | bytes[mainLength + 1];

        a = (chunk & 64512) >> 10; // 64512 = (2^6 - 1) << 10
        b = (chunk & 1008) >> 4; // 1008  = (2^6 - 1) << 4

        // Set the 2 least significant bits to zero
        c = (chunk & 15) << 2; // 15    = 2^4 - 1

        base64 += encodings[a] + encodings[b] + encodings[c] + '=';
    }

    return base64;
}

function ZipImagePlayer(options) {
    this.op = options;
    this._URL = (window.URL || window.webkitURL || window.MozURL
        || window.MSURL);
    this._Blob = (window.Blob || window.WebKitBlob || window.MozBlob
        || window.MSBlob);
    this._BlobBuilder = (window.BlobBuilder || window.WebKitBlobBuilder
        || window.MozBlobBuilder || window.MSBlobBuilder);
    this._Uint8Array = (window.Uint8Array || window.WebKitUint8Array
        || window.MozUint8Array || window.MSUint8Array);
    this._DataView = (window.DataView || window.WebKitDataView
        || window.MozDataView || window.MSDataView);
    this._ArrayBuffer = (window.ArrayBuffer || window.WebKitArrayBuffer
        || window.MozArrayBuffer || window.MSArrayBuffer);
    this._maxLoadAhead = 0;
    if (!this._URL) {
        this._debugLog("No URL support! Will use slower data: URLs.");
        // Throttle loading to avoid making playback stalling completely while
        // loading images...
        this._maxLoadAhead = 10;
    }
    if (!this._Blob) {
        this._error("No Blob support");
    }
    if (!this._Uint8Array) {
        this._error("No Uint8Array support");
    }
    if (!this._DataView) {
        this._error("No DataView support");
    }
    if (!this._ArrayBuffer) {
        this._error("No ArrayBuffer support");
    }
    this._isSafari = Object.prototype.toString.call(
        window.HTMLElement).indexOf('Constructor') > 0;
    this._loadingState = 0;
    this._dead = false;
    this._context = options.canvas.getContext("2d");
    this._files = {};
    this._frameCount = this.op.metadata.frames.length;
    this._debugLog("Frame count: " + this._frameCount);
    this._frame = 0;
    this._loadFrame = 0;
    this._frameImages = [];
    this._paused = false;
    this._loadTimer = null;
    this._startLoad();
    if (this.op.autoStart) {
        this.play();
    } else {
        this._paused = true;
    }
}

ZipImagePlayer.prototype = {
    _trailerBytes: 30000,
    _failed: false,
    _mkerr: function (msg) {
        var _this = this;
        return function () {
            _this._error(msg);
        }
    },
    _error: function (msg) {
        this._failed = true;
        throw Error("ZipImagePlayer error: " + msg);
    },
    _debugLog: function (msg) {
        if (this.op.debug) {
            console.log(msg);
        }
    },
    _load: function (offset, length, callback) {
        var _this = this;
        // Unfortunately JQuery doesn't support ArrayBuffer XHR
        var xhr = new XMLHttpRequest();
        xhr.addEventListener("load", function (ev) {
            if (_this._dead) {
                return;
            }
            _this._debugLog("Load: " + offset + " " + length + " status=" +
                xhr.status);
            if (xhr.status == 200) {
                _this._debugLog("Range disabled or unsupported, complete load");
                offset = 0;
                length = xhr.response.byteLength;
                _this._len = length;
                _this._buf = xhr.response;
                _this._bytes = new _this._Uint8Array(_this._buf);
            } else {
                if (xhr.status != 206) {
                    _this._error("Unexpected HTTP status " + xhr.status);
                }
                if (xhr.response.byteLength != length) {
                    _this._error("Unexpected length " +
                        xhr.response.byteLength +
                        " (expected " + length + ")");
                }
                _this._bytes.set(new _this._Uint8Array(xhr.response), offset);
            }
            if (callback) {
                callback.apply(_this, [offset, length]);
            }
        }, false);
        xhr.addEventListener("error", this._mkerr("Fetch failed"), false);
        xhr.open("GET", this.op.source);
        xhr.responseType = "arraybuffer";
        if (offset != null && length != null) {
            var end = offset + length;
            xhr.setRequestHeader("Range", "bytes=" + offset + "-" + (end - 1));
            if (this._isSafari) {
                // Range request caching is broken in Safari
                // https://bugs.webkit.org/show_bug.cgi?id=82672
                xhr.setRequestHeader("Cache-control", "no-cache");
                xhr.setRequestHeader("If-None-Match", Math.random().toString());
            }
        }
        /*this._debugLog("Load: " + offset + " " + length);*/
        xhr.send();
    },
    _startLoad: function () {
        var _this = this;
        if (!this.op.source) {
            // Unpacked mode (individiual frame URLs) - just load the frames.
            this._loadNextFrame();
            return;
        }
        $.ajax({
            url: this.op.source,
            type: "HEAD"
        }).done(function (data, status, xhr) {
            if (_this._dead) {
                return;
            }
            _this._pHead = 0;
            _this._pNextHead = 0;
            _this._pFetch = 0;
            var len = parseInt(xhr.getResponseHeader("Content-Length"));
            if (!len) {
                _this._debugLog("HEAD request failed: invalid file length.");
                _this._debugLog("Falling back to full file mode.");
                _this._load(null, null, function (off, len) {
                    _this._pTail = 0;
                    _this._pHead = len;
                    _this._findCentralDirectory();
                });
                return;
            }
            _this._debugLog("Len: " + len);
            _this._len = len;
            _this._buf = new _this._ArrayBuffer(len);
            _this._bytes = new _this._Uint8Array(_this._buf);
            var off = len - _this._trailerBytes;
            if (off < 0) {
                off = 0;
            }
            _this._pTail = len;
            _this._load(off, len - off, function (off, len) {
                _this._pTail = off;
                _this._findCentralDirectory();
            });
        }).fail(this._mkerr("Length fetch failed"));
    },
    _findCentralDirectory: function () {
        // No support for ZIP file comment
        var dv = new this._DataView(this._buf, this._len - 22, 22);
        if (dv.getUint32(0, true) != 0x06054b50) {
            this._error("End of Central Directory signature not found");
        }
        var cd_count = dv.getUint16(10, true);
        var cd_size = dv.getUint32(12, true);
        var cd_off = dv.getUint32(16, true);
        if (cd_off < this._pTail) {
            this._load(cd_off, this._pTail - cd_off, function () {
                this._pTail = cd_off;
                this._readCentralDirectory(cd_off, cd_size, cd_count);
            });
        } else {
            this._readCentralDirectory(cd_off, cd_size, cd_count);
        }
    },
    _readCentralDirectory: function (offset, size, count) {
        var dv = new this._DataView(this._buf, offset, size);
        var p = 0;
        for (var i = 0; i < count; i++) {
            if (dv.getUint32(p, true) != 0x02014b50) {
                this._error("Invalid Central Directory signature");
            }
            var compMethod = dv.getUint16(p + 10, true);
            var uncompSize = dv.getUint32(p + 24, true);
            var nameLen = dv.getUint16(p + 28, true);
            var extraLen = dv.getUint16(p + 30, true);
            var cmtLen = dv.getUint16(p + 32, true);
            var off = dv.getUint32(p + 42, true);
            if (compMethod != 0) {
                this._error("Unsupported compression method");
            }
            p += 46;
            var nameView = new this._Uint8Array(this._buf, offset + p, nameLen);
            var name = "";
            for (var j = 0; j < nameLen; j++) {
                name += String.fromCharCode(nameView[j]);
            }
            p += nameLen + extraLen + cmtLen;
            /*this._debugLog("File: " + name + " (" + uncompSize +
                           " bytes @ " + off + ")");*/
            this._files[name] = { off: off, len: uncompSize };
        }
        // Two outstanding fetches at any given time.
        // Note: the implementation does not support more than two.
        if (this._pHead >= this._pTail) {
            this._pHead = this._len;
            $(this).triggerHandler("loadProgress", [this._pHead / this._len]);
            this._loadNextFrame();
        } else {
            this._loadNextChunk();
            this._loadNextChunk();
        }
    },
    _loadNextChunk: function () {
        if (this._pFetch >= this._pTail) {
            return;
        }
        var off = this._pFetch;
        var len = this.op.chunkSize;
        if (this._pFetch + len > this._pTail) {
            len = this._pTail - this._pFetch;
        }
        this._pFetch += len;
        this._load(off, len, function () {
            if (off == this._pHead) {
                if (this._pNextHead) {
                    this._pHead = this._pNextHead;
                    this._pNextHead = 0;
                } else {
                    this._pHead = off + len;
                }
                if (this._pHead >= this._pTail) {
                    this._pHead = this._len;
                }
                /*this._debugLog("New pHead: " + this._pHead);*/
                $(this).triggerHandler("loadProgress",
                    [this._pHead / this._len]);
                if (!this._loadTimer) {
                    this._loadNextFrame();
                }
            } else {
                this._pNextHead = off + len;
            }
            this._loadNextChunk();
        });
    },
    _fileDataStart: function (offset) {
        var dv = new DataView(this._buf, offset, 30);
        var nameLen = dv.getUint16(26, true);
        var extraLen = dv.getUint16(28, true);
        return offset + 30 + nameLen + extraLen;
    },
    _isFileAvailable: function (name) {
        var info = this._files[name];
        if (!info) {
            this._error("File " + name + " not found in ZIP");
        }
        if (this._pHead < (info.off + 30)) {
            return false;
        }
        return this._pHead >= (this._fileDataStart(info.off) + info.len);
    },
    _loadNextFrame: function () {
        if (this._dead) {
            return;
        }
        var frame = this._loadFrame;
        if (frame >= this._frameCount) {
            return;
        }
        var meta = this.op.metadata.frames[frame];
        if (!this.op.source) {
            // Unpacked mode (individiual frame URLs)
            this._loadFrame += 1;
            this._loadImage(frame, meta.file, false);
            return;
        }
        if (!this._isFileAvailable(meta.file)) {
            return;
        }
        this._loadFrame += 1;
        var off = this._fileDataStart(this._files[meta.file].off);
        var end = off + this._files[meta.file].len;
        var url;
        var mime_type = this.op.metadata.mime_type || "image/png";
        if (this._URL) {
            var slice;
            if (!this._buf.slice) {
                slice = new this._ArrayBuffer(this._files[meta.file].len);
                var view = new this._Uint8Array(slice);
                view.set(this._bytes.subarray(off, end));
            } else {
                slice = this._buf.slice(off, end);
            }
            var blob;
            try {
                blob = new this._Blob([slice], { type: mime_type });
            }
            catch (err) {
                this._debugLog("Blob constructor failed. Trying BlobBuilder..."
                    + " (" + err.message + ")");
                var bb = new this._BlobBuilder();
                bb.append(slice);
                blob = bb.getBlob();
            }
            /*_this._debugLog("Loading " + meta.file + " to frame " + frame);*/
            url = this._URL.createObjectURL(blob);
            this._loadImage(frame, url, true);
        } else {
            url = ("data:" + mime_type + ";base64,"
                + base64ArrayBuffer(this._buf, off, end - off));
            this._loadImage(frame, url, false);
        }
    },
    _loadImage: function (frame, url, isBlob) {
        var _this = this;
        var image = new Image();
        var meta = this.op.metadata.frames[frame];
        image.addEventListener('load', function () {
            _this._debugLog("Loaded " + meta.file + " to frame " + frame);
            if (isBlob) {
                _this._URL.revokeObjectURL(url);
            }
            if (_this._dead) {
                return;
            }
            _this._frameImages[frame] = image;
            $(_this).triggerHandler("frameLoaded", frame);
            if (_this._loadingState == 0) {
                _this._displayFrame.apply(_this);
            }
            if (frame >= (_this._frameCount - 1)) {
                _this._setLoadingState(2);
                _this._buf = null;
                _this._bytes = null;
            } else {
                if (!_this._maxLoadAhead ||
                    (frame - _this._frame) < _this._maxLoadAhead) {
                    _this._loadNextFrame();
                } else if (!_this._loadTimer) {
                    _this._loadTimer = setTimeout(function () {
                        _this._loadTimer = null;
                        _this._loadNextFrame();
                    }, 200);
                }
            }
        });
        image.src = url;
    },
    _setLoadingState: function (state) {
        if (this._loadingState != state) {
            this._loadingState = state;
            $(this).triggerHandler("loadingStateChanged", [state]);
        }
    },
    _displayFrame: function () {
        if (this._dead) {
            return;
        }
        var _this = this;
        var meta = this.op.metadata.frames[this._frame];
        this._debugLog("Displaying frame: " + this._frame + " " + meta.file);
        var image = this._frameImages[this._frame];
        if (!image) {
            this._debugLog("Image not available!");
            this._setLoadingState(0);
            return;
        }
        if (this._loadingState != 2) {
            this._setLoadingState(1);
        }
        if (this.op.autosize) {
            if (this._context.canvas.width != image.width || this._context.canvas.height != image.height) {
                // make the canvas autosize itself according to the images drawn on it
                // should set it once, since we don't have variable sized frames
                this._context.canvas.width = image.width;
                this._context.canvas.height = image.height;
            }
        };
        this._context.clearRect(0, 0, this.op.canvas.width,
            this.op.canvas.height);
        this._context.drawImage(image, 0, 0);
        $(this).triggerHandler("frame", this._frame);
        if (!this._paused) {
            this._timer = setTimeout(function () {
                _this._timer = null;
                _this._nextFrame.apply(_this);
            }, meta.delay);
        }
    },
    _nextFrame: function (frame) {
        if (this._frame >= (this._frameCount - 1)) {
            if (this.op.loop) {
                this._frame = 0;
            } else {
                this.pause();
                return;
            }
        } else {
            this._frame += 1;
        }
        this._displayFrame();
    },
    play: function () {
        if (this._dead) {
            return;
        }
        if (this._paused) {
            $(this).triggerHandler("play", [this._frame]);
            this._paused = false;
            this._displayFrame();
        }
    },
    pause: function () {
        if (this._dead) {
            return;
        }
        if (!this._paused) {
            if (this._timer) {
                clearTimeout(this._timer);
            }
            this._paused = true;
            $(this).triggerHandler("pause", [this._frame]);
        }
    },
    rewind: function () {
        if (this._dead) {
            return;
        }
        this._frame = 0;
        if (this._timer) {
            clearTimeout(this._timer);
        }
        this._displayFrame();
    },
    stop: function () {
        this._debugLog("Stopped!");
        this._dead = true;
        if (this._timer) {
            clearTimeout(this._timer);
        }
        if (this._loadTimer) {
            clearTimeout(this._loadTimer);
        }
        this._frameImages = null;
        this._buf = null;
        this._bytes = null;
        $(this).triggerHandler("stop");
    },
    getCurrentFrame: function () {
        return this._frame;
    },
    getLoadedFrames: function () {
        return this._frameImages.length;
    },
    getFrameCount: function () {
        return this._frameCount;
    },
    hasError: function () {
        return this._failed;
    }
}

// https://greasyfork.org/zh-CN/scripts/417760-checkjquery
var checkJQuery = function () {
    // 单个 CDN 的等待上限。取 5 秒是为了覆盖冷 DNS 与慢速链路，同时在 CDN 被拦截且不返回
    // error 事件时仍能及时切换到下一个。
    const JQUERY_CDN_TIMEOUT = 5000;
    let jqueryCdns = [
        'http://code.jquery.com/jquery-2.1.4.min.js',
        'https://ajax.aspnetcdn.com/ajax/jquery/jquery-2.1.4.min.js',
        'https://ajax.googleapis.com/ajax/libs/jquery/2.1.4/jquery.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/jquery/2.1.4/jquery.min.js',
        'https://apps.bdimg.com/libs/jquery/2.1.4/jquery.min.js',
    ];
    function isJQueryValid() {
        try {
            let wd = unsafeWindow;
            if (wd.jQuery && !wd.$) {
                wd.$ = wd.jQuery;
            }
            $();
            return true;
        } catch (exception) {
            return false;
        }
    }
    // 监听器必须在插入文档之前挂好：动态创建的 script 在插入时才开始请求，
    // 插入后再挂监听存在漏掉事件的可能。
    function insertJQuery(url, onLoad, onError) {
        let script = document.createElement('script');
        script.addEventListener('load', onLoad);
        script.addEventListener('error', onError);
        script.src = url;
        document.head.appendChild(script);
        return script;
    }
    function converProtocolIfNeeded(url) {
        let isHttps = location.href.indexOf('https://') != -1;
        let urlIsHttps = url.indexOf('https://') != -1;

        if (isHttps && !urlIsHttps) {
            return url.replace('http://', 'https://');
        } else if (!isHttps && urlIsHttps) {
            return url.replace('https://', 'http://');
        }
        return url;
    }
    function waitAndCheckJQuery(cdnIndex, resolve) {
        if (cdnIndex >= jqueryCdns.length) {
            iLog.e('无法加载 JQuery，正在退出。');
            resolve(false);
            return;
        }
        let url = converProtocolIfNeeded(jqueryCdns[cdnIndex]);
        iLog.i('尝试第 ' + (cdnIndex + 1) + ' 个 JQuery CDN：' + url + '。');
        // 上游在插入 script 后固定等待 100 毫秒即判定该 CDN 不可用。跨域脚本加载通常需要
        // 50 至 300 毫秒，冷 DNS 更久，因此正常网络下也会在半秒内烧完全部 CDN 并报错退出，
        // 而被 remove 的请求仍在进行，其中之一稍后定义了 jQuery，使外层 LoadJQ 的下一轮
        // 重试侥幸成功。表现为启动被拖慢数秒、每轮重复请求全部 CDN、控制台出现可恢复的 error。
        // 改为以 load 与 error 事件判定，并保留超时兜底，避免 CDN 既不成功也不失败时永久挂起。
        let settled = false;
        let timer = null;
        let next = function (reason) {
            if (settled) {
                return;
            }
            settled = true;
            clearTimeout(timer);
            if (isJQueryValid()) {
                iLog.i('已加载 JQuery。');
                resolve(true);
                return;
            }
            iLog.w('第 ' + (cdnIndex + 1) + ' 个 CDN 不可用：' + reason + '。');
            script.remove();
            waitAndCheckJQuery(cdnIndex + 1, resolve);
        };
        let script = insertJQuery(url, function () {
            next('已加载但未检出 jQuery');
        }, function () {
            next('请求失败');
        });
        timer = setTimeout(function () {
            next('超时');
        }, JQUERY_CDN_TIMEOUT);
    }
    return new Promise(function (resolve) {
        if (isJQueryValid()) {
            iLog.i('已加载 jQuery。');
            resolve(true);
        } else {
            iLog.i('未发现 JQuery，尝试加载。');
            waitAndCheckJQuery(0, resolve);
        }
    });
}

let Lang = {
    // 自动选择
    auto: -1,
    // 中文-中国大陆
    zh_CN: 0,
    // 英语-美国
    en_US: 1,
    // 俄语-俄罗斯
    ru_RU: 2,
    // 日本語-日本
    ja_JP: 3,
};
let Texts = {};
Texts[Lang.zh_CN] = {
    // 安装或更新后弹出的提示
    install_title: '欢迎使用 Pixiv Previewer Plus',
    install_body: '<div style="position: absolute;left: 50%;top: 30%;font-size: 20px; color: white;transform:translate(-50%,0);"><p style="text-indent: 2em;">欢迎反馈问题和提出建议！ ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">反馈页面</a></p><br><p style="text-indent: 2em;">如果您是第一次使用，推荐到 ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus" target="_blank">详情页</a> 查看脚本介绍。</p></div>',
    upgrade_body: '<h3>新的设置菜单!</h3>&nbsp&nbsp<p style="text-indent: 2em;">感谢各位使用 Pixiv Previewer,本次更新调整了设置菜单的视觉效果,欢迎反馈问题和提出建议! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">反馈页面</a></p>',
    // 设置项
    setting_settingSection: '设置',
    setting_language: '语言',
    setting_preview: '预览',
    setting_animePreview: '动图预览',
    setting_sort: '启用排序',
    setting_sectionIllustSearch: '搜索页 · 插画&漫画排序',
    setting_sectionIllustMember: '用户页 · 插画&漫画排序',
    setting_sectionIllustBookmark: '收藏页 · 插画&漫画排序',
    setting_sectionNovelSearch: '搜索页 · 小说排序',
    setting_sectionNovelMember: '用户页 · 小说排序',
    setting_sectionNovelBookmark: '收藏页 · 小说排序',
    setting_anime: '动图下载（动图预览及详情页生效）',
    setting_origin: '预览时优先显示原图（慢）',
    setting_previewDelay: '延迟显示预览图（毫秒）',
    setting_previewByKey: '使用按键控制预览图展示（Ctrl）',
    setting_previewByKeyHelp: '开启后鼠标移动到图片上不再展示预览图，按下Ctrl键才展示，同时“延迟显示预览”设置项不生效。',
    setting_maxPage: '每次排序时统计的最大页数',
    setting_rangeError: '收藏数须为非负整数，启用上限时须大于下限。',
    setting_favMax: '收藏数上限，保留少于该值的作品，0 表示不限',
    setting_hideWork: '隐藏收藏数少于设定值的作品。未启用排序时，仅隐藏当前页中符合条件的作品，被隐藏的位置不补位',
    setting_hideAiWork: '隐藏 AI 生成作品',
    setting_onlyAiWork: '只显示 AI 生成作品',
    setting_hideFav: '排序时隐藏已收藏的作品',
    setting_hideFollowed: '排序时隐藏已关注画师作品',
    setting_hideByTag: '隐藏指定标签的作品',
    setting_hideByTagPlaceholder: '输入标签名，如 "tag1|tag2"，支持正则',
    setting_hideByUser: '隐藏指定用户的作品',
    setting_hideByUserPlaceholder: '输入作者 UID，多个 UID 可用空格、顿号、逗号或竖线分隔。',
    setting_userIdError: '请输入纯数字的作者 UID，多个 UID 可用空格、顿号、中英文逗号或竖线分隔。',
    setting_clearFollowingCache: '清除缓存',
    setting_clearFollowingCacheHelp: '关注画师信息会在本地保存一天，如果希望立即更新，请点击清除缓存',
    setting_followingCacheCleared: '已清除缓存，请刷新页面。',
    setting_blank: '使用新标签页打开作品详情页',
    setting_turnPage: '使用键盘←→进行翻页（排序后的页面）',
    setting_save: '保存设置',
    setting_reset: '重置脚本',
    setting_resetHint: '这会删除所有设置，相当于重新安装脚本，确定要重置吗？',
    setting_exportSettings: '导出设置',
    setting_importSettings: '导入设置',
    setting_importConfirm: '将用文件中的 %1 项设置覆盖当前设置，另有 %2 项无法识别，将被忽略。导入后页面会刷新，确定要导入吗？',
    setting_importErrTooLarge: '文件超过 1 MB，不是有效的设置文件，未导入。',
    setting_importErrNotJson: '文件内容不是有效的 JSON，未导入。',
    setting_importErrNotSettingsFile: '该文件不是 Pixiv Previewer Plus 导出的设置文件，未导入。',
    setting_importErrNewer: '该文件来自更新版本的脚本，请先升级脚本后再导入。',
    setting_importErrSchema: '该文件的设置结构版本不受支持，未导入。',
    setting_importErrValue: '设置项 %1 的取值无效，整个导入未执行。',
    setting_importReadFailed: '读取文件失败，未导入。',
    setting_exportFailed: '生成或下载设置文件失败。',
    setting_novelMaxPage: '小说排序时统计的最大页数',
    setting_novelHideWork: '隐藏收藏数少于设定值的作品。未启用排序时，仅隐藏当前页中符合条件的作品，被隐藏的位置不补位',
    setting_novelHideFav: '排序时隐藏已收藏的作品',
    setting_previewFullScreen: '全屏预览',
    setting_scrollLockWhenPreview: '预览时阻止页面滚动',
    setting_logLevel: '日志等级',
    setting_close: '关闭',
    setting_maxXhr: '收藏数并发（推荐 64）',
    setting_bookmarkCountBadge: '显示收藏数徽章',
    setting_bookmarkCountCacheHours: '收藏数缓存有效期（小时，0 为不缓存）',
    setting_groupCache: '插画和漫画分组排序复用收藏数（小时，0 为最新数据优先）',
    setting_hideByCountLessThan: '隐藏图片张数少于设定值的作品',
    setting_hideByCountMoreThan: '隐藏图片张数多于设定值的作品',
    // 搜索时过滤值太高
    sort_noWork: '没有可以显示的作品（隐藏了 %1 个作品）',
    sort_getWorks: '正在获取第%1/%2页作品',
    sort_getBookmarkCount: '获取收藏数：%1/%2',
    sort_getPublicFollowing: '获取公开关注画师',
    sort_getPrivateFollowing: '获取私有关注画师',
    sort_filtering: '过滤%1收藏量低于%2的作品',
    sort_filteringHideFavorite: '已收藏和',
    sort_fullSizeThumb: '全尺寸缩略图（搜索页、用户页）',
    sort_sortByBookmark: '按❤️排序',
    sort_sortByLike: '按👍排序',
    sort_sortByView: '按👀排序',
    // 小说排序
    nsort_getWorks: '正在获取第1%/2%页作品',
    nsort_sorting: '正在按收藏量排序',
    nsort_hideFav: '排序时隐藏已收藏的作品',
    nsort_hideFollowed: '排序时隐藏已关注作者作品',
    sort_stop: '停止排序',
    sort_cancel: '取消排序',
    sort_start: '开始排序',
    sort_disableHint: '「%1」将不再自动排序，页面会刷新',
    sort_enableHint: '保存以下设置并开启「%1」的自动排序，页面会刷新',
    sort_barPageCount: '页数',
    sort_barFavFilter: '最低❤️',
    sort_barHideByTag: '隐藏标签',
    sort_barHideByUser: '隐藏用户',
    text_sort: '排序'
};
// translate by google
Texts[Lang.en_US] = {
    install_title: 'Welcome to Pixiv Previewer Plus',
    install_body: '<div style="position: absolute;left: 50%;top: 30%;font-size: 20px; color: white;transform:translate(-50%,0);"><p style="text-indent: 2em;">Feedback questions and suggestions are welcome! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">Feedback Page</a></p><br><p style="text-indent: 2em;">If you are using it for the first time, it is recommended to go to the ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus" target="_blank">Details Page</a> to see the script introduction.</p></div>',
    upgrade_body: '<h3>New settings menu!</h3>&nbsp&nbsp<p style="text-indent: 2em;">Thanks to all Pixiv Previewer users, this update adjusts the visual effect of the settings menu, and feedback questions and suggestions are welcome! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">Feedback Page</a></p>',
    setting_settingSection: 'Settings',
    setting_language: 'Language',
    setting_preview: 'Preview',
    setting_animePreview: 'Animation preview',
    setting_sort: 'Enable sorting',
    setting_sectionIllustSearch: 'Search Page · Illust & Manga Sorting',
    setting_sectionIllustMember: 'User Page · Illust & Manga Sorting',
    setting_sectionIllustBookmark: 'Bookmark Page · Illust & Manga Sorting',
    setting_sectionNovelSearch: 'Search Page · Novel Sorting',
    setting_sectionNovelMember: 'User Page · Novel Sorting',
    setting_sectionNovelBookmark: 'Bookmark Page · Novel Sorting',
    setting_anime: 'Animation download (Preview and Artwork page)',
    setting_origin: 'Display original image when preview (slow)',
    setting_previewDelay: 'Delay of display preview image(Million seconds)',
    setting_previewByKey: 'Use keys to control the preview image display (Ctrl)',
    setting_previewByKeyHelp: 'After enabling it, move the mouse to the picture and no longer display the preview image. Press the Ctrl key to display it, and the "Delayed Display Preview" setting item does not take effect.',
    setting_maxPage: 'Maximum number of pages counted per sort',
    setting_rangeError: 'Enter whole numbers from 0. A nonzero maximum must exceed the minimum.',
    setting_favMax: 'Keep works with fewer bookmarks than this value (0 for no limit)',
    setting_hideWork: 'Hide works with bookmark count less than set value. When sorting is off, only matching works on the current page are hidden and the gaps are not filled',
    setting_hideAiWork: 'Hide AI works',
    setting_onlyAiWork: 'Show only AI-generated works',
    setting_hideFav: 'Hide favorites when sorting',
    setting_hideFollowed: 'Hide artworks of followed artists when sorting',
    setting_hideByTag: 'Hide artworks by tag',
    setting_hideByTagPlaceholder: 'Input tag name, e.g. "tag1|tag2", regular expressions supported',
    setting_hideByUser: 'Hide artworks by user',
    setting_hideByUserPlaceholder: 'Separate author IDs with spaces, commas (, ， 、) or |.',
    setting_userIdError: 'Enter numeric author IDs separated by spaces, commas (, ， 、) or |.',
    setting_clearFollowingCache: 'Clear Cache',
    setting_clearFollowingCacheHelp: 'The folloing artists info. will be saved locally for one day, if you want to update immediately, please click this to clear cache',
    setting_followingCacheCleared: 'Success, please refresh the page.',
    setting_blank: 'Open works\' details page in new tab',
    setting_turnPage: 'Use ← → to turn pages (sorted pages)',
    setting_save: 'Save',
    setting_reset: 'Reset',
    setting_resetHint: 'This will delete all settings and set it to default. Are you sure?',
    setting_exportSettings: 'Export Settings',
    setting_importSettings: 'Import Settings',
    setting_importConfirm: 'This will overwrite %1 current settings with the values in the file, and %2 unrecognized items will be ignored. The page will reload after importing. Continue?',
    setting_importErrTooLarge: 'The file is larger than 1 MB and is not a valid settings file. Nothing was imported.',
    setting_importErrNotJson: 'The file is not valid JSON. Nothing was imported.',
    setting_importErrNotSettingsFile: 'The file is not a settings file exported by Pixiv Previewer Plus. Nothing was imported.',
    setting_importErrNewer: 'The file comes from a newer version of the script. Please update the script before importing.',
    setting_importErrSchema: 'The settings structure version of the file is not supported. Nothing was imported.',
    setting_importErrValue: 'The value of setting %1 is invalid. Nothing was imported.',
    setting_importReadFailed: 'Failed to read the file. Nothing was imported.',
    setting_exportFailed: 'Failed to generate or download the settings file.',
    setting_novelMaxPage: 'Maximum number of pages counted for novel sorting',
    setting_novelHideWork: 'Hide works with bookmark count less than set value. When sorting is off, only matching works on the current page are hidden and the gaps are not filled',
    setting_novelHideFav: 'Hide favorites when sorting',
    setting_previewFullScreen: 'Full screen preview',
    setting_scrollLockWhenPreview: 'Prevent page scrolling during preview',
    setting_logLevel: 'Log Level',
    setting_close: 'Close',
    setting_maxXhr: 'Bookmark count concurrency (recommended 64)',
    setting_bookmarkCountBadge: 'Show bookmark count badges',
    setting_bookmarkCountCacheHours: 'Bookmark count cache lifetime (hours, 0 disables the cache)',
    setting_groupCache: 'Reuse bookmark counts in illustration and manga groups (hours, 0 for latest)',
    setting_hideByCountLessThan: 'Hide works with image count less than set value',
    setting_hideByCountMoreThan: 'Hide works with image count more than set value',
    sort_noWork: 'No works to display (%1 works hideen)',
    sort_getWorks: 'Getting artworks of page: %1 of %2',
    sort_getBookmarkCount: 'Getting bookmark count of artworks：%1 of %2',
    sort_getPublicFollowing: 'Getting public following list',
    sort_getPrivateFollowing: 'Getting private following list',
    sort_filtering: 'Filtering%1works with bookmark count less than %2',
    sort_filteringHideFavorite: ' favorited works and ',
    sort_fullSizeThumb: 'Display not cropped images.(Search page and User page only.)',
    sort_sortByBookmark: 'Sort by ❤️',
    sort_sortByLike: 'Sort by 👍',
    sort_sortByView: 'Sort by 👀',
    nsort_getWorks: 'Getting novels of page: 1% of 2%',
    nsort_sorting: 'Sorting by bookmark cound',
    nsort_hideFav: 'Hide favorites when sorting',
    nsort_hideFollowed: 'Hide artworks of followed authors when sorting',
    sort_stop: 'Stop sorting',
    sort_cancel: 'Cancel sorting',
    sort_start: 'Start sorting',
    sort_disableHint: 'Auto sorting for "%1" will be turned off and the page will reload',
    sort_enableHint: 'Save these settings and turn on auto sorting for "%1"; the page will reload',
    sort_barPageCount: 'Pages',
    sort_barFavFilter: 'Min ❤️',
    sort_barHideByTag: 'Hide tags',
    sort_barHideByUser: 'Hide users',
    text_sort: 'sort',
};
// RU: перевод от  vanja-san
Texts[Lang.ru_RU] = {
    install_title: 'Добро пожаловать в Pixiv Previewer Plus',
    install_body: '<div style="position: absolute;left: 50%;top: 30%;font-size: 20px; color: white;transform:translate(-50%,0);"><p style="text-indent: 2em;">Вопросы и предложения приветствуются! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">Страница обратной связи</a></p><br><p style="text-indent: 2em;">Если вы используете это впервые, рекомендуется перейти к ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus" target="_blank">Странице подробностей</a>, чтобы посмотреть введение в скрипт.</p></div>',
    upgrade_body: '<h3>Новое меню настроек!</h3>&nbsp&nbsp<p style="text-indent: 2em;">Спасибо всем пользователям Pixiv Previewer, это обновление изменило визуальный эффект меню настроек, вопросы и предложения приветствуются! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">Страница обратной связи</a></p>',
    setting_settingSection: 'Настройки',
    setting_language: 'Язык',
    setting_preview: 'Предпросмотр',
    setting_animePreview: 'Анимация предпросмотра',
    setting_sort: 'Включить сортировку',
    setting_sectionIllustSearch: 'Страница поиска · Сортировка иллюстраций и манги',
    setting_sectionIllustMember: 'Страница пользователя · Сортировка иллюстраций и манги',
    setting_sectionIllustBookmark: 'Страница закладок · Сортировка иллюстраций и манги',
    setting_sectionNovelSearch: 'Страница поиска · Сортировка романов',
    setting_sectionNovelMember: 'Страница пользователя · Сортировка романов',
    setting_sectionNovelBookmark: 'Страница закладок · Сортировка романов',
    setting_logLevel: 'Уровень журнала',
    setting_anime: 'Анимация скачивания (Страницы предпросмотра и Artwork)',
    setting_origin: 'При предпросмотре, показывать изображения с оригинальным качеством (медленно)',
    setting_previewDelay: 'Задержка отображения предпросмотра изображения (Миллион секунд)',
    setting_previewByKey: 'Использовать клавиши для управления отображением предпросмотра изображения (Ctrl)',
    setting_previewByKeyHelp: 'После включения, перемещение мыши к изображению больше не отображает предпросмотр изображения. Нажмите клавишу Ctrl, чтобы отобразить его, и параметр "Задержка отображения предпросмотра" не будет действовать.',
    setting_maxPage: 'Максимальное количество страниц, подсчитанных за сортировку',
    setting_rangeError: 'Укажите неотрицательные целые числа. Верхняя граница должна превышать нижнюю.',
    setting_favMax: 'Число закладок меньше заданного значения, 0 — без ограничения',
    setting_hideWork: 'Скрыть работы с количеством закладок меньше установленного значения. Если сортировка отключена, скрываются только подходящие работы на текущей странице, освободившиеся места не заполняются',
    setting_hideAiWork: 'Скрыть работы, созданные ИИ',
    setting_onlyAiWork: 'Показывать только работы, созданные ИИ',
    setting_hideFav: 'При сортировке, скрыть избранное',
    setting_hideFollowed: 'При сортировке, скрыть работы художников на которых подписаны',
    setting_hideByTag: 'Скрыть работы с указанным тегом',
    setting_hideByTagPlaceholder: 'Введите имя тега, например "tag1|tag2", поддерживается регулярное выражение',
    setting_hideByUser: 'Скрыть работы от указанного пользователя',
    setting_hideByUserPlaceholder: 'Разделяйте ID авторов пробелами, запятыми (, ， 、) или |.',
    setting_userIdError: 'Введите числовые ID авторов через пробел, запятую (, ， 、) или |.',
    setting_clearFollowingCache: 'Очистить кэш',
    setting_clearFollowingCacheHelp: 'Следующая информация о художниках будет сохранена локально в течение одного дня, если вы хотите обновить её немедленно, нажмите на эту кнопку, чтобы очистить кэш',
    setting_followingCacheCleared: 'Готово, обновите страницу.',
    setting_blank: 'Открывать страницу с описанием работы на новой вкладке',
    setting_turnPage: 'Использовать ← → для перелистывания страниц (отсортированные страницы)',
    setting_save: 'Сохранить',
    setting_reset: 'Сбросить',
    setting_resetHint: 'Это удалит все настройки и установит их по умолчанию. Продолжить?',
    setting_exportSettings: 'Экспорт настроек',
    setting_importSettings: 'Импорт настроек',
    setting_importConfirm: 'Текущие настройки будут перезаписаны значениями из файла: %1 шт., ещё %2 неопознанных элементов будут пропущены. После импорта страница перезагрузится. Продолжить?',
    setting_importErrTooLarge: 'Файл больше 1 МБ и не является допустимым файлом настроек. Ничего не импортировано.',
    setting_importErrNotJson: 'Содержимое файла не является допустимым JSON. Ничего не импортировано.',
    setting_importErrNotSettingsFile: 'Файл не является файлом настроек, экспортированным Pixiv Previewer Plus. Ничего не импортировано.',
    setting_importErrNewer: 'Файл создан более новой версией скрипта. Сначала обновите скрипт, затем повторите импорт.',
    setting_importErrSchema: 'Версия структуры настроек в файле не поддерживается. Ничего не импортировано.',
    setting_importErrValue: 'Недопустимое значение настройки %1. Импорт не выполнен.',
    setting_importReadFailed: 'Не удалось прочитать файл. Ничего не импортировано.',
    setting_exportFailed: 'Не удалось создать или скачать файл настроек.',
    setting_novelMaxPage: 'Максимальное количество страниц, подсчитанных за сортировку романа',
    setting_novelHideWork: 'Скрыть работы с количеством закладок меньше установленного значения. Если сортировка отключена, скрываются только подходящие работы на текущей странице, освободившиеся места не заполняются',
    setting_novelHideFav: 'При сортировке, скрыть избранное',
    setting_previewFullScreen: 'Предпросмотр в полноэкранном режиме',
    setting_scrollLockWhenPreview: 'Блокировать прокрутку страницы при предпросмотре',
    setting_close: 'Закрыть',
    setting_maxXhr: 'Количество закладок (рекомендуется 64)',
    setting_bookmarkCountBadge: 'Показывать значки с количеством закладок',
    setting_bookmarkCountCacheHours: 'Срок хранения кэша количества закладок (часы, 0 отключает кэш)',
    setting_groupCache: 'Кеш закладок для групп иллюстраций и манги (часы, 0 — свежие данные)',
    setting_hideByCountLessThan: 'Скрыть работы с количеством изображений меньше установленного значения',
    setting_hideByCountMoreThan: 'Скрыть работы с количеством изображений больше установленного значения',
    sort_noWork: 'Нет работ для отображения (%1 works hidden)',
    sort_getWorks: 'Получение иллюстраций страницы: %1 из %2',
    sort_getBookmarkCount: 'Получение количества закладок artworks：%1 из %2',
    sort_getPublicFollowing: 'Получение публичного списка подписок',
    sort_getPrivateFollowing: 'Получение приватного списка подписок',
    sort_filtering: 'Фильтрация %1 работ с количеством закладок меньше чем %2',
    sort_filteringHideFavorite: ' избранные работы и ',
    sort_fullSizeThumb: 'Показать неотредактированное изображение (Страницы поиска и Artwork)',
    sort_sortByBookmark: 'Сортировать по ❤️',
    sort_sortByLike: 'Сортировать по 👍',
    sort_sortByView: 'Сортировать по 👀',
    nsort_getWorks: 'Получение романов страницы: 1% из 2%',
    nsort_sorting: 'Сортировка по количеству закладок',
    nsort_hideFav: 'При сортировке, скрыть избранное',
    nsort_hideFollowed: 'При сортировке, скрыть работы художников на которых подписаны',
    sort_stop: 'Остановить сортировку',
    sort_cancel: 'Отменить сортировку',
    sort_start: 'Начать сортировку',
    sort_disableHint: 'Автосортировка «%1» будет отключена, страница перезагрузится',
    sort_enableHint: 'Сохранить эти настройки и включить автосортировку «%1»; страница перезагрузится',
    sort_barPageCount: 'Страниц',
    sort_barFavFilter: 'Мин. ❤️',
    sort_barHideByTag: 'Скрыть теги',
    sort_barHideByUser: 'Скрыть пользователей',
    text_sort: 'Сортировать'
};
Texts[Lang.ja_JP] = {
    install_title: 'Welcome to Pixiv Previewer Plus',
    install_body: '<div style="position: absolute;left: 50%;top: 30%;font-size: 20px; color: white;transform:translate(-50%,0);"><p style="text-indent: 2em;">ご意見や提案は大歓迎です! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">フィードバックページ</a></p><br><p style="text-indent: 2em;">初めて使う場合は、☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus" target="_blank">詳細ページ</a> でスクリプトの紹介を見ることをお勧めします。</p></div>',
    upgrade_body: '<h3>新しい設定メニュー!</h3>&nbsp&nbsp<p style="text-indent: 2em;">Pixiv Previewerをご利用いただきありがとうございます。このアップデートでは、設定メニューのビジュアルエフェクトが調整されました。問題や提案をお待ちしております! ☞<a style="color: green;" href="https://github.com/LightlyFloat/pixiv-previewer-plus/issues" target="_blank">フィードバックページ</a></p>',
    setting_settingSection: '設定',
    setting_language: '言語',
    setting_preview: 'プレビュー機能',
    setting_animePreview: 'うごイラプレビュー',
    setting_sort: 'ソートを有効にする',
    setting_sectionIllustSearch: '検索ページ · イラスト&漫画のソート',
    setting_sectionIllustMember: 'ユーザーページ · イラスト&漫画のソート',
    setting_sectionIllustBookmark: 'ブックマークページ · イラスト&漫画のソート',
    setting_sectionNovelSearch: '検索ページ · 小説のソート',
    setting_sectionNovelMember: 'ユーザーページ · 小説のソート',
    setting_sectionNovelBookmark: 'ブックマークページ · 小説のソート',
    setting_logLevel: 'ログレベル',
    setting_anime: 'うごイラダウンロード',
    setting_origin: '最大サイズの画像を表示する(遅くなる可能性がある)',
    setting_previewDelay: 'カーソルを重ねてからプレビューするまでの遅延(ミリ秒)',
    setting_previewByKey: 'キーでプレビュー画像の表示を制御する (Ctrl)',
    setting_previewByKeyHelp: 'これを有効にすると、画像にマウスを移動してもプレビュー画像が表示されなくなります。Ctrlキーを押すと表示され、 \"遅延表示プレビュー\" の設定項目は無効になります。',
    setting_maxPage: 'ソートするときに取得する最大ページ数',
    setting_rangeError: '0 以上の整数を入力し、上限は下限を超える値にしてください。',
    setting_favMax: 'ブックマーク数がこの値未満の作品を表示。0 は上限なし',
    setting_hideWork: '一定以下のブクマーク数の作品を非表示にする。ソート無効時は現在のページの該当作品のみ非表示にし、空いた位置は詰めない',
    setting_hideAiWork: 'AIの作品を非表示にする',
    setting_onlyAiWork: 'AI生成作品のみ表示',
    setting_hideFav: 'ブックマーク数をソート時に非表示にする',
    setting_hideFollowed: 'ソート時にフォローしているアーティストの作品を非表示',
    setting_hideByTag: '指定したタグの作品を非表示',
    setting_hideByTagPlaceholder: 'タグ名を入力してください（例："tag1|tag2"、正規表現対応）',
    setting_hideByUser: '指定したユーザーの作品を非表示',
    setting_hideByUserPlaceholder: '作者の ID を空白、読点（、）、カンマ（，,）または | で区切ってください。',
    setting_userIdError: '作者の ID は半角数字で入力し、空白、読点（、）、カンマ（，,）または | で区切ってください。',
    setting_clearFollowingCache: 'キャッシュをクリア',
    setting_clearFollowingCacheHelp: 'フォローしているアーティストの情報がローカルに1日保存されます。すぐに更新したい場合は、このキャッシュをクリアしてください。',
    setting_followingCacheCleared: '成功しました。ページを更新してください。',
    setting_blank: '作品の詳細ページを新しいタブで開く',
    setting_turnPage: '← → を使用してページをめくる（ソート後のページ）',
    setting_save: 'Save',
    setting_reset: 'Reset',
    setting_resetHint: 'これにより、すべての設定が削除され、デフォルトに設定されます。よろしいですか？',
    setting_exportSettings: '設定をエクスポート',
    setting_importSettings: '設定をインポート',
    setting_importConfirm: 'ファイルの内容で現在の設定 %1 件を上書きします。認識できない %2 件は無視されます。インポート後にページが再読み込みされます。続行しますか？',
    setting_importErrTooLarge: 'ファイルが 1 MB を超えており、有効な設定ファイルではありません。インポートしませんでした。',
    setting_importErrNotJson: 'ファイルの内容が有効な JSON ではありません。インポートしませんでした。',
    setting_importErrNotSettingsFile: 'Pixiv Previewer Plus がエクスポートした設定ファイルではありません。インポートしませんでした。',
    setting_importErrNewer: 'このファイルはより新しいバージョンのスクリプトで作成されています。スクリプトを更新してからインポートしてください。',
    setting_importErrSchema: 'ファイルの設定構造のバージョンには対応していません。インポートしませんでした。',
    setting_importErrValue: '設定項目 %1 の値が無効です。インポートは実行されませんでした。',
    setting_importReadFailed: 'ファイルの読み込みに失敗しました。インポートしませんでした。',
    setting_exportFailed: '設定ファイルの作成またはダウンロードに失敗しました。',
    setting_novelMaxPage: '小説のソートのページ数の最大値',
    setting_novelHideWork: '設定値未満のブックマーク数の作品を非表示。ソート無効時は現在のページの該当作品のみ非表示にし、空いた位置は詰めない',
    setting_novelHideFav: 'ソート時にお気に入りを非表示',
    setting_previewFullScreen: '全画面プレビュー',
    setting_scrollLockWhenPreview: 'プレビュー時にページのスクロールをロックする',
    setting_close: '閉じる',
    setting_maxXhr: 'ブックマーク数の同時リクエスト数（推奨64）',
    setting_bookmarkCountBadge: 'ブックマーク数バッジを表示',
    setting_bookmarkCountCacheHours: 'ブックマーク数キャッシュの有効期間（時間、0 でキャッシュしない）',
    setting_groupCache: 'イラスト・漫画グループのブックマーク数再利用（時間、0 で最新優先）',
    setting_hideByCountLessThan: '画像数が設定値未満の作品を非表示',
    setting_hideByCountMoreThan: '画像数が設定値を超える作品を非表示',
    sort_noWork: '表示する作品がありません（%1 作品が非表示）',
    sort_getWorks: 'ページの作品を取得中：%1 / %2',
    sort_getBookmarkCount: '作品のブックマーク数を取得中：%1 / %2',
    sort_getPublicFollowing: '公開フォロー一覧を取得中',
    sort_getPrivateFollowing: '非公開フォロー一覧を取得中',
    sort_filtering: 'ブックマーク数が%2未満の作品%1件をフィルタリング',
    sort_filteringHideFavorite: ' お気に入り登録済みの作品および  ',
    sort_fullSizeThumb: 'トリミングされていない画像を表示（検索ページおよびユーザーページのみ）。',
    sort_sortByBookmark: '❤️ でソート',
    sort_sortByLike: '👍 でソート',
    sort_sortByView: '👀 でソート',
    nsort_getWorks: '小説のページを取得中：1% / 2%',
    nsort_sorting: 'ブックマーク数で並べ替え',
    nsort_hideFav: 'ソート時にお気に入りを非表示',
    nsort_hideFollowed: 'ソート時にフォロー済み作者の作品を非表示',
    sort_stop: '並べ替えを停止',
    sort_cancel: '並べ替えを解除',
    sort_start: '並べ替えを開始',
    sort_disableHint: '「%1」の自動並べ替えをオフにし、ページを再読み込みします',
    sort_enableHint: '以下の設定を保存して「%1」の自動並べ替えをオンにし、ページを再読み込みします',
    sort_barPageCount: 'ページ数',
    sort_barFavFilter: '最小❤️',
    sort_barHideByTag: 'タグを非表示',
    sort_barHideByUser: 'ユーザーを非表示',
    text_sort: 'ソート'
};

// 语言
let g_language = Lang.auto;
// 仅在需要重新显示升级提示时更新此标记。沿用旧值，避免切换版本号时重复弹窗。
let g_version = '3.7.37';
// 添加收藏需要这个
let g_csrfToken = '';
// 打的日志数量，超过一定数值清空控制台
let g_logCount = 0;
// 当前页面类型
let g_pageType = -1;
// 图片详情页的链接，使用时替换 #id#
let g_artworkUrl = '/artworks/#id#';
// 获取图片链接的链接
let g_getArtworkUrl = '/ajax/illust/#id#/pages';
// 获取动图下载链接的链接
let g_getUgoiraUrl = '/ajax/illust/#id#/ugoira_meta';
// 获取小说列表的链接
let g_getNovelUrl = '/ajax/search/novels/#key#?word=#key#&p=#page#'
// 鼠标位置
let g_mousePos = { x: 0, y: 0 };
// 加载中图片
let g_loadingImage = 'https://pp-1252089172.cos.ap-chengdu.myqcloud.com/loading.gif';
// 页面打开时的 url
let initialUrl = location.href;
// 设置
let g_settings;
// 排序时同时请求收藏量的 Request 数量，没必要太多，并不会加快速度
let g_maxXhr = 64;
// 排序是否完成（如果排序时页面出现了非刷新切换，强制刷新）
let g_sortComplete = true;
// 小说收藏数独立筛选的停止函数，站内跳转时调用以还原被隐藏的卡片。无筛选运行时为 null。
let g_novelFavFilterStop = null;

// 页面相关的一些预定义，包括处理页面元素等
let PageType = {
    // 搜索（不包含小说搜索）
    Search: 0,
    // 关注的新作品
    BookMarkNew: 1,
    // 发现
    Discovery: 2,
    // 用户主页
    Member: 3,
    // 首页
    Home: 4,
    // 排行榜
    Ranking: 5,
    // 大家的新作品
    NewIllust: 6,
    // R18
    R18: 7,
    // 自己的收藏页
    BookMark: 8,
    // 动态
    Stacc: 9,
    // 作品详情页（处理动图预览及下载）
    Artwork: 10,
    // 小说页
    NovelSearch: 11,
    // 搜索顶部 tab
    SearchTop: 12,
    // 用户页的小说子标签
    MemberNovel: 13,
    // 收藏页的插画漫画子标签
    BookMarkArtwork: 14,
    // 收藏页的小说子标签
    BookMarkNovel: 15,

    // 总数
    PageTypeCount: 16,
};
let Pages = {};
/* Pages 必须实现的函数
 * PageTypeString: string，字符串形式的 PageType
 * bool CheckUrl: function(string url)，用于检查一个 url 是否是当前页面的目标 url
 * ReturnMap ProcessPageElements: function()，处理页面（寻找图片元素、添加属性等），返回 ReturnMap
 * ReturnMap GetProcessedPageElements: function(), 返回上一次 ProcessPageElements 的返回值（如果没有上次调用则调用一次）
 * Object GetToolBar: function(), 返回工具栏元素（右下角那个，用来放设置按钮）
 * HasAutoLoad: bool，表示这个页面是否有自动加载功能
 */
let ReturnMapSample = {
    // 页面是否加载完成，false 意味着后面的成员无效
    loadingComplete: false,
    // 控制元素，每个图片的鼠标响应元素
    controlElements: [],
    // 可有可无，如果为 true，强制重新刷新预览功能
    forceUpdate: false,
};
let ControlElementsAttributesSample = {
    // 图片信息，内容如下：
    // [必需] 图片 id
    illustId: 0,
    // [必需] 图片类型（0：普通图片，2：动图）
    illustType: 0,
    // [必需] 页数
    pageCount: 1,
    // [可选] 标题
    title: '',
    // [可选] 作者 id
    userId: 0,
    // [可选] 作者昵称
    userName: '',
    // [可选] 收藏数
    bookmarkCount: 0,
};

function findToolbarCommon() {
    let toolbar = $('#pp-toolbar');
    if (toolbar.length > 0) {
        return toolbar.get(0);
    }
    $('body').append('<div id="pp-toolbar" style="position:fixed;right:28px;bottom:160px;"></div>')
    return $('#pp-toolbar').get(0);
}
function findToolbarOld() {
    return $('._toolmenu').get(0);
}
function convertThumbUrlToSmall(thumbUrl) {
    // 目前发现有以下两种格式的缩略图
    // https://i.pximg.net/c/128x128/custom-thumb/img/2021/01/31/20/35/53/87426718_p0_custom1200.jpg
    // https://i.pximg.net/c/128x128/img-master/img/2021/01/31/10/57/06/87425082_p0_square1200.jpg
    let replace1 = 'c/540x540_70/img-master';
    //let replace1 = 'img-master'; // 这个是转到regular的，比small的大多了，会很慢
    let replace2 = '_master';
    return thumbUrl.replace(/c\/.*\/custom-thumb/, replace1).replace('_custom', replace2)
        .replace(/c\/.*\/img-master/, replace1).replace('_square', replace2);
}
function processElementListCommon(lis, controlFinder) {
    $.each(lis, function (i, e) {
        let li = $(e);

        // 只填充必须的几个，其他的目前用不着
        let ctlAttrs = {
            illustId: 0,
            illustType: 0,
            pageCount: 1,
        };

        let links = li.find('a');
        let imageLink = null;
        for (let i = 0; i < links.length; ++i) {
            imageLink = $(links[i]);
            let link = imageLink.attr('href');
            if (link == null) {
                iLog.w('Invalid href, skip this.');
                continue;
            }
            let linkMatched = link.match(/artworks\/(\d+)/);
            if (linkMatched) {
                ctlAttrs.illustId = linkMatched[1];
                break;
            } else {
                iLog.e('Get illustId failed, skip this list item!');
                continue;
            }
        }
        if (imageLink == null) {
            iLog.w('Can not found img or imageLink, skip this.');
            return;
        }

        let animationSvg = imageLink.children('div:first').find('svg:first');
        let animationIcon = imageLink.children('div:first').find('pixiv-icon[name="24/Play"]');
        let pageCountSpan = imageLink.children('div:last').find('span:last');

        if (animationSvg.length > 0 || animationIcon.length > 0) {
            ctlAttrs.illustType = 2;
        }
        if (pageCountSpan.length > 0) {
            ctlAttrs.pageCount = parseInt(pageCountSpan.text());
        }

        // 添加 attr
        let control;
        if (controlFinder) {
            control = controlFinder(li);
        } else {
            control = li.find('div:first>div:first');
        }
        // 兜底部分页面，如 hover 作者头像弹出的作品预览
        if (control.length == 0) {
            control = li;
        }
        control.attr({
            'illustId': ctlAttrs.illustId,
            'illustType': ctlAttrs.illustType,
            'pageCount': ctlAttrs.pageCount
        });
        control.addClass('pp-control');
    });
}
function replaceThumbCommon(elements) {
    $.each(elements, (i, e) => {
        e = $(e);
        let img = e.find('img');
        if (img.length == 0) {
            iLog.w('No img in the control element.');
            return true;
        }
        let src = img.attr('src');
        let fullSizeSrc = convertThumbUrlToSmall(src);
        if (src != fullSizeSrc) {
            img.attr('src', fullSizeSrc).css('object-fit', 'contain');
        }
    });
}
function findLiByImgTag() {
    let lis = [];
    $.each($('img'), (i, e) => {
        let el = $(e);
        let p = el;
        for (let i = 0; i < 3; ++i) {
            p = p.parent();
            if (p.length == 0) break;
            if (p.attr('data-gtm-value') == '') continue;
            let href = p.attr('href');
            if (undefined == href || href == '') continue;
            if (href.indexOf('/artwork') == -1) continue;
            for (let i = 0; i < 10; ++i) {
                el = el.parent();
                if (el.length == 0) {
                    break;
                }
                // 常用的 <li>
                if (el.get(0).tagName == 'LI') {
                    lis.push(el);
                    break;
                }
                // <ul> 套 <div>（当 ul 用） 再套 <div>
                // 作品页收藏后弹出的推荐作品
                // <ul>
                //  <div>
                //    <div></div>
                //    <div></div>
                //  </div>
                // </ul>
                if (el.parent().parent().length > 0 &&
                    el.parent().parent().get(0).tagName == 'UL' &&
                    el.parent().parent().children().length == 1) {
                    lis.push(el);
                    break;
                }
                // <ul> 套 <div>
                // <ul>
                //  <div></div>
                //  <div></div>
                // </ul>
                if (el.parent().length > 0 &&
                    el.parent().get(0).tagName == 'UL' &&
                    el.parent().children().length > 1) {
                    lis.push(el);
                    break;
                }
                // 主页、作品页的翻页列表
                if (el.parent().parent().length > 0 && el.parent().parent().get(0).tagName == 'NAV') {
                    lis.push(el);
                    break;
                }
                // 推荐用户列表
                if (el.get(0).tagName == 'DIV' && el.attr('type') == 'illust') {
                    lis.push(el);
                    break;
                }
            }
        }
    });
    return lis;
}

// Replaces deleted artwork indicators with search engine links.
function showSearchLinksForDeletedArtworks() {
    // Array of search engines.
    const searchEngines = [
        { name: 'Google', url: 'https://www.google.com/search?q=' },
        { name: 'Bing', url: 'https://www.bing.com/search?q=' },
        { name: 'Baidu', url: 'https://www.baidu.com/s?wd=' }
    ];
    // Find all <span> elements with a "to" attribute.
    const spans = document.querySelectorAll('span[to]');
    spans.forEach(span => {
        const artworkPath = span.getAttribute('to');
        // Check if the span indicates that it is a deleted artwork
        if (span.textContent.trim() === "-----" && artworkPath.startsWith("/artworks/")) {
            // Extract ID from artworkPath by slicing off "/artworks/".
            const keyword = `pixiv "${artworkPath.slice(10)}"`
            // Create a container element to hold the links.
            const container = document.createElement('span');
            container.className = span.className;
            // For each search engine, create an <a> element and append it to the container.
            searchEngines.forEach((engine, i) => {
                const link = document.createElement("a");
                link.href = engine.url + encodeURIComponent(keyword);
                link.textContent = engine.name; // Display the search engine's name.
                link.target = "_blank"; // Open in a new tab.
                container.appendChild(link);
                // Append a separator between links, except after the last one.
                if (i < searchEngines.length - 1) {
                    container.appendChild(document.createTextNode(' | '));
                }
            });
            // Replace the original <span> with the container holding the links.
            span.parentNode.replaceChild(container, span);
        }
    });
}

const artworkSearchTypes = {
    artwork: 'artworks',
    artworks: 'artworks',
    manga: 'manga',
    illustrations: 'illustrations',
    illust_ugoira: 'illustrations',
    illust: 'illustrations',
    ugoira: 'illustrations',
};

Pages[PageType.Search] = {
    PageTypeString: 'SearchPage',
    CheckUrl: function (url) {
        if (/^https?:\/\/www\.pixiv\.net\/(en\/)?search\?/.test(url)) {
            const type = new URL(url).searchParams.get('type');
            return Object.hasOwn(artworkSearchTypes, type);
        }
        return /^https?:\/\/www\.pixiv\.net\/(en\/)?tags\/.*\/(artworks|illustrations|manga|ugoira)/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let sections = $('section');
        iLog.d('Page has ' + sections.length + ' <section>.');
        iLog.d(sections);

        let premiumSectionIndex = -1;
        let resultSectionIndex = 0;

        $.each(sections, (i, e) => {
            if ($(e).find('aside').length > 0) {
                premiumSectionIndex = i;
            } else {
                resultSectionIndex = i;
            }
        });

        iLog.v('premium: ' + premiumSectionIndex);
        iLog.v('result: ' + resultSectionIndex);

        if (premiumSectionIndex != -1) {
            let aside = $(sections[premiumSectionIndex]).find('aside');
            $.each(aside.children(), (i, e) => {
                if (e.tagName.toLowerCase() != 'ul') {
                    e.remove();
                } else {
                    $(e).css('-webkit-mask', '0');
                }
            });
            aside.next().remove();
        }

        // 兼容新版本
        let lis = [];
        if (sections.length == 0 || premiumSectionIndex == resultSectionIndex) {
            let imageContainer = $('div[data-ga4-label="works_content"]');
            lis = imageContainer.children('div:last').children('div').toArray();
            if (premiumSectionIndex != -1) {
                let lis2 = $(sections[premiumSectionIndex]).find('ul').find('li');
                lis = lis.concat(lis2.toArray());
            }
            this.private.pageSelector = imageContainer.next('nav').get(0);
            this.private.imageListContainer = imageContainer.children('div:last').get(0);
        } else {
            let ul = $(sections[resultSectionIndex]).find('ul');
            lis = ul.find('li').toArray();
            if (premiumSectionIndex != -1) {
                let lis2 = $(sections[premiumSectionIndex]).find('ul').find('li');
                lis = lis.concat(lis2.toArray());
            }
            this.private.pageSelector = ul.next().get(0);
            // fix: 除了“顶部”，“插画”、“漫画”的页选择器挪到了外面，兼容这种情况
            if (this.private.pageSelector == null) {
                this.private.pageSelector = ul.parent().next().get(0);
            }
            this.private.imageListContainer = ul.get(0);
        }

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    // 搜索页有 lazyload，不开排序的情况下，最后几张图片可能会无法预览。这里把它当做自动加载处理
    HasAutoLoad: true,
    GetImageListContainer: function () {
        return this.private.imageListContainer;
    },
    GetFirstImageElement: function () {
        let li = $(this.private.imageListContainer).find('li');
        if (li.length > 0) {
            return li.get(0);
        }
        return $(this.private.imageListContainer).children('div:first').get(0);
    },
    GetPageSelector: function () {
        return this.private.pageSelector;
    },
    private: {
        imageListContainer: null,
        pageSelector: null,
        returnMap: null,
    },
};
Pages[PageType.BookMarkNew] = {
    PageTypeString: 'BookMarkNewPage',
    CheckUrl: function (url) {
        return /^https:\/\/www.pixiv.net\/bookmark_new_illust.php.*/.test(url) ||
            /^https:\/\/www.pixiv.net\/bookmark_new_illust_r18.php.*/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let sections = $('section');
        iLog.d('Page has ' + sections.length + ' <section>.');
        iLog.d(sections);

        let lis = sections.find('ul').find('li');
        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;

        // 全尺寸缩略图
        if (g_settings.fullSizeThumb) {
            if (!this.private.returnMap.loadingComplete) {
                return;
            }
            replaceThumbCommon(this.private.returnMap.controlElements);
        }

        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
Pages[PageType.Discovery] = {
    PageTypeString: 'DiscoveryPage',
    CheckUrl: function (url) {
        return /^https?:\/\/www.pixiv.net\/discovery.*/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let containerDiv = $('.gtm-illust-recommend-zone');
        if (containerDiv.length > 0) {
            iLog.d('Found container div.');
            iLog.d(containerDiv);
        } else {
            iLog.e('Can not found container div.');
            return returnMap;
        }

        let lis = containerDiv.find('ul').children('li');
        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
// 解析 /users/{id} 系列地址，返回用户 id 与其后的路径段。不是该系列地址时返回 null。
function parseUserPagePath(url) {
    let m = /^https?:\/\/www\.pixiv\.net(?:\/en)?\/users\/(\d+)(\/[^?#]*)?/.exec(url);
    if (!m) {
        return null;
    }
    let segs = (m[2] || '').split('/').filter(function (s) { return s.length > 0; });
    return { userId: m[1], segs: segs };
}
// 把 /users/{id} 系列地址归入唯一的页面类型，保证 Member、MemberNovel、BookMarkArtwork、
// BookMarkNovel 四者互斥。上游 Member 的正则未做结尾锚定，收藏页与小说子标签都被判为用户页，
// 而排序须按页面类型区分数据来源，因此必须先拆开。
// 不属于后三类的子路径，例如关注列表与珍藏册，仍归入 Member，与上游行为一致。
function classifyUserPage(url) {
    let p = parseUserPagePath(url);
    if (!p) {
        return -1;
    }
    let s = p.segs;
    if (s[0] === 'bookmarks' && s[1] === 'artworks') {
        return PageType.BookMarkArtwork;
    }
    if (s[0] === 'bookmarks' && s[1] === 'novels') {
        return PageType.BookMarkNovel;
    }
    if (s[0] === 'novels') {
        return PageType.MemberNovel;
    }
    return PageType.Member;
}
// 定位作品网格与分页控件。2026-09-30 实测：用户页的 artworks、manga 子标签与收藏页的网格
// 均为单个 ul，每页 48 件；分页控件为含 p= 链接的 nav。以含作品链接的 li 最多的 ul 为网格，
// 不依赖 styled-components 生成的类名，因为类名随 pixiv 的构建变化。
function findWorksGridCommon() {
    let container = null;
    let bestCount = 0;
    $('ul').each(function (i, ul) {
        let count = $(ul).children('li').filter(function () {
            return $(this).find('a[href*="/artworks/"]').length > 0;
        }).length;
        if (count > bestCount) {
            container = ul;
            bestCount = count;
        }
    });
    let pageSelector = null;
    $('nav').each(function (i, nav) {
        let pageLinks = $(nav).find('a').filter(function () {
            return /[?&]p=\d+/.test($(this).attr('href') || '');
        });
        if (pageLinks.length > 0) {
            pageSelector = nav;
            return false;
        }
    });
    return { container: container, pageSelector: pageSelector };
}
// 超时范围包括响应体读取。仅等待响应头仍可能卡在 json()。
async function fetchSortJson(url, credentials, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { credentials, signal: controller.signal });
        if (!response.ok) {
            const error = new Error('HTTP ' + response.status);
            error.status = response.status;
            error.retryAfter = response.headers.get('retry-after');
            throw error;
        }
        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function sortRetryDelay(value, fallback) {
    if (!value) return fallback;
    const text = String(value).trim();
    let ms;
    if (/^\d+$/.test(text)) {
        ms = Number(text) * 1000;
    } else if (/^\w{3,9}[, ]/.test(text)) {
        ms = Date.parse(text) - Date.now();
    }
    return Number.isSafeInteger(ms) && ms > 0 ? ms : fallback;
}

const SORT_COOLDOWN_WAIT_CAP_MS = 15000;
const SORT_RECOVERY_CHECK_MS = 250;

function createSortCooldown(kind, credentials) {
    const storageKey = 'pp-sort-' + kind + '-cooldown';
    let deadline = 0;
    let recovery = null;
    let backoffUntil = 0;

    function extend(until) {
        if (!Number.isSafeInteger(until) || until <= deadline) return;
        deadline = until;
        // 每次延长都换一组计数器，旧请求的成功只能影响原来的组。
        recovery = { active: 0, limit: 1 };
    }

    function refresh() {
        try {
            const stored = localStorage.getItem(storageKey);
            if (stored === null && recovery?.shared && deadline <= Date.now()) {
                recovery.limit = Math.max(recovery.limit, 2);
            }
            extend(Number(stored));
            if (recovery && Number(stored) === deadline) recovery.shared = true;
        } catch (err) {
            // 禁用站点存储时，排序和徽章仍共享本页的冷却时间。
        }
    }

    function remaining(now = Date.now()) {
        refresh();
        const wait = Math.max(deadline, backoffUntil) - now;
        if (wait > 0) return wait;
        if (recovery && recovery.active >= recovery.limit) return SORT_RECOVERY_CHECK_MS;
        return 0;
    }

    function backoff(delay) {
        backoffUntil = Math.max(backoffUntil, Date.now() + delay);
    }

    async function request(url, fallback, background, isCurrent) {
        const waitUntil = Date.now() + SORT_COOLDOWN_WAIT_CAP_MS;
        while (true) {
            if (!isCurrent()) throw new Error('Page changed or requests stopped');
            const now = Date.now();
            let wait = remaining(now);
            // 用户点击重试可发起一次恢复探测，自动预加载必须等前台确认恢复。
            if (!wait && background === true && recovery?.limit === 1) wait = SORT_RECOVERY_CHECK_MS;
            if (!wait && recovery?.limit === 1 && typeof navigator !== 'undefined' && navigator.locks) {
                const attempt = await navigator.locks.request(storageKey, { ifAvailable: true }, lock => {
                    if (!lock || remaining() > 0) return null;
                    if (!isCurrent()) throw new Error('Page changed or requests stopped');
                    return send(url, fallback).then(json => ({ json }));
                });
                if (attempt) return attempt.json;
                wait = SORT_RECOVERY_CHECK_MS;
            }
            if (!wait) return send(url, fallback);
            if (background || now + wait > waitUntil) {
                const error = new Error('Pixiv ' + kind + ' cooldown: retry after ' + Math.ceil(wait / 1000) + 's');
                error.status = 429;
                error.cooldownMs = wait;
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, wait));
        }
    }
    async function send(url, fallback) {
        const group = recovery;
        if (group) group.active++;
        try {
            const json = await fetchSortJson(url, credentials);
            if (group && group === recovery && !json?.error && json?.body &&
                (kind === 'list' || Number.isFinite(json.body.bookmarkCount))) {
                if (group.limit === 1) {
                    refresh();
                    if (group !== recovery) return json;
                    try {
                        if (Number(localStorage.getItem(storageKey)) === deadline) localStorage.removeItem(storageKey);
                    } catch (err) {}
                }
                group.limit++;
                if (group.limit >= 64) recovery = null;
            }
            return json;
        } catch (err) {
            if (err.status === 429) {
                refresh();
                extend(Date.now() + sortRetryDelay(err.retryAfter, fallback));
                try {
                    localStorage.setItem(storageKey, String(deadline));
                    recovery.shared = true;
                } catch (storageError) {}
            }
            throw err;
        } finally {
            if (group) group.active--;
            if (group && group === recovery && group.limit === 1) backoff(fallback);
        }
    }

    return { remaining, request, backoff, capacity: () => recovery?.limit ?? 64 };
}

const detailCooldown = createSortCooldown('detail', 'omit');
const listCooldown = createSortCooldown('list', 'include');

function sortCooldownRemaining(kind) {
    if (kind === 'detail') return detailCooldown.remaining();
    if (kind === 'list') return listCooldown.remaining();
    return 0;
}

// 搜索、用户和收藏列表共用，只有完整的成功响应才能进入排序。
async function fetchPixivListJson(url, background = false) {
    const pageUrl = location.href;
    const isCurrent = () => location.href === pageUrl;
    for (let attempt = 1; ; attempt++) {
        let json;
        try {
            json = await listCooldown.request(url, 1000 * attempt, background, isCurrent);
        } catch (err) {
            if (background || err.cooldownMs || !isCurrent() || attempt >= 3 ||
                (err.status && err.status !== 429 && err.status < 500)) throw err;
            if (err.status !== 429) {
                const delay = sortRetryDelay(err.retryAfter, 1000 * attempt);
                if (delay > SORT_COOLDOWN_WAIT_CAP_MS) throw err;
                await new Promise(resolve => setTimeout(resolve, delay));
            }
            iLog.w('List request failed: ' + err + ', retry ' + attempt + '/2.');
            continue;
        }
        if (!json || json.error || !json.body) throw new Error('API error: ' + (json && json.message));
        return json;
    }
}

function showSortFailure(grid, reason, retry) {
    iLog.e('Sort aborted: ' + reason);
    $('#pp-sort-failure').remove();
    if (!grid || !$(grid)[0]?.isConnected) return;
    const messages = {
        [Lang.zh_CN]: { failed: '排序未完成，请稍后重试', retry: '重试' },
        [Lang.en_US]: { failed: 'Sort failed. Please retry later.', retry: 'Retry' },
        [Lang.ru_RU]: { failed: 'Сортировка не завершена. Повторите позже.', retry: 'Повторить' },
        [Lang.ja_JP]: { failed: '並べ替えに失敗しました。後でもう一度お試しください。', retry: '再試行' },
    };
    const text = messages[g_language] || messages[Lang.en_US];
    const notice = $('<div id="pp-sort-failure" role="alert"></div>')
        .css({ color: 'var(--charcoal-text1)', margin: '12px 0', textAlign: 'center' })
        .text(text.failed);
    $('<button type="button"></button>').text(text.retry)
        .css({ marginLeft: '12px', padding: '6px 14px', borderRadius: '16px', cursor: 'pointer',
            color: 'var(--charcoal-text1)', background: 'var(--charcoal-surface2)', border: '1px solid currentColor' })
        .one('click', function () {
            notice.remove();
            retry();
        }).appendTo(notice);
    $(grid).before(notice);
}
// 判断卡片能否作为排序重建的模板。须与 clearAndUpdateWorks 模板提取阶段的必需元素一一对应：
// 已被 processElementListCommon 处理的 .pp-control、其首个链接内已载入的缩略图、
// 链接之后的收藏按钮区、链接内末尾的标签区，以及 .pp-control 之后的标题区。
function isUsableCardTemplate(el) {
    if (!el) {
        return false;
    }
    let control = $(el).find('.pp-control');
    if (control.length === 0) {
        return false;
    }
    let imageLink = control.find('a:first');
    return imageLink.length > 0 &&
        /\/artworks\/\d+/.test(imageLink.attr('href') || '') &&
        imageLink.find('img:first').length > 0 &&
        imageLink.next().length > 0 &&
        imageLink.children('div:last').length > 0 &&
        control.next().length > 0;
}
Pages[PageType.Member] = {
    PageTypeString: 'MemberPage/MemberIllustPage/MemberBookMark',
    CheckUrl: function (url) {
        return classifyUserPage(url) === PageType.Member;
    },
    ProcessPageElements: function () {
        showSearchLinksForDeletedArtworks();
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let lis = findLiByImgTag();
        iLog.d(lis);

        let sections = $('section');
        iLog.d('Page has ' + sections.length + ' <section>.');
        iLog.d(sections);

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        let grid = findWorksGridCommon();
        this.private.imageListContainer = grid.container;
        this.private.pageSelector = grid.pageSelector;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;

        // 全尺寸缩略图
        if (g_settings.fullSizeThumb) {
            if (!this.private.returnMap.loadingComplete) {
                return;
            }
            replaceThumbCommon(this.private.returnMap.controlElements);
        }

        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    // 跟搜索页一样的情况
    HasAutoLoad: true,
    GetImageListContainer: function () {
        return this.private.imageListContainer;
    },
    // 取网格中首个已被处理且图片已载入的卡片作为重建模板。缩略图为懒加载，
    // 首个 li 未必已有 img，以其为模板会使重建出的卡片全部缺图。
    GetFirstImageElement: function () {
        let lis = $(this.private.imageListContainer).children('li');
        for (let i = 0; i < lis.length; i++) {
            if ($(lis[i]).find('.pp-control img').length > 0) {
                return lis[i];
            }
        }
        return null;
    },
    GetPageSelector: function () {
        return this.private.pageSelector;
    },
    private: {
        returnMap: null,
        imageListContainer: null,
        pageSelector: null,
    },
};
// 用户页小说子标签、收藏页插画漫画与小说子标签，卡片处理方式与用户页相同。
// 各自复制一份条目，使 private 状态互相独立，页面内切换子标签时不会串用上一页的容器。
function createMemberLikePage(pageType, pageTypeString) {
    let page = {};
    for (let key in Pages[PageType.Member]) {
        if (key !== 'private') {
            page[key] = Pages[PageType.Member][key];
        }
    }
    page.PageTypeString = pageTypeString;
    page.CheckUrl = function (url) {
        return classifyUserPage(url) === pageType;
    };
    page.private = { returnMap: null, imageListContainer: null, pageSelector: null };
    return page;
}
// 返回当前地址的插画漫画排序数据来源，不支持排序的地址返回 null。
// 用户页只对概览与 artworks、illustrations、manga 四类地址排序。带标签的作品子路径
// 如 /users/{id}/artworks/{tag} 需要另一个接口取数，此处不支持，返回 null 以免对全部作品排序、
// 产生与页面所示不符的结果。收藏页的标签取自 /bookmarks/artworks/ 之后的路径段。
function getIllustSortSource(url) {
    if (g_pageType == PageType.Search) {
        return { kind: 'search' };
    }
    let p = parseUserPagePath(url);
    if (!p) {
        return null;
    }
    let s = p.segs;
    if (g_pageType == PageType.Member) {
        let categories = null;
        // 用户主页 /users/{id} 的作品网格位于精选作品之下，卡片结构与 artworks 子标签相同，
        // 只是首屏之外的缩略图尚未懒加载。等待网格进入视口的处理见 PixivSK。
        if (s.length === 0 || (s.length === 1 && s[0] === 'artworks')) {
            categories = ['illusts', 'manga'];
        } else if (s.length === 1 && s[0] === 'illustrations') {
            categories = ['illusts'];
        } else if (s.length === 1 && s[0] === 'manga') {
            categories = ['manga'];
        }
        if (categories) {
            return { kind: 'user', userId: p.userId, categories: categories };
        }
        // 用户页的标签筛选。2026-09-30 实测 pixiv 对 /users/{id}/artworks/{tag}、/illustrations/{tag}、
        // /manga/{tag} 分别请求 illustmanga/tag、illusts/tag、manga/tag，以 offset 分页、每页 48 件，
        // 返回 works 与 total，形状与收藏页一致。
        const tagEndpoints = { artworks: 'illustmanga', illustrations: 'illusts', manga: 'manga' };
        if (s.length === 2 && tagEndpoints[s[0]]) {
            return { kind: 'userTag', userId: p.userId, endpoint: tagEndpoints[s[0]], tag: decodeURIComponent(s[1]) };
        }
        return null;
    }
    if (g_pageType == PageType.BookMarkArtwork) {
        // rest 区分公开与非公开收藏，order 与 mode 对应页面上的排序方式与年龄限制筛选。
        // 2026-09-30 实测 pixiv 自身对 /bookmarks/artworks/%23Sombra 发出的请求为
        // tag=#Sombra&offset=0&limit=48&rest=show&order=desc&mode=all，缺省值取自该请求。
        let params = new URLSearchParams();
        try {
            params = new URL(url).searchParams;
        } catch (e) {
            iLog.w('Cannot parse url for bookmark params: ' + url);
        }
        let tag = s.length > 2 ? decodeURIComponent(s.slice(2).join('/')) : '';
        return {
            kind: 'bookmark',
            userId: p.userId,
            rest: params.get('rest') === 'hide' ? 'hide' : 'show',
            order: params.get('order') || 'desc',
            mode: params.get('mode') || 'all',
            tag: tag
        };
    }
    return null;
}
Pages[PageType.MemberNovel] = createMemberLikePage(PageType.MemberNovel, 'MemberNovelPage');
Pages[PageType.BookMarkArtwork] = createMemberLikePage(PageType.BookMarkArtwork, 'BookMarkArtworkPage');
Pages[PageType.BookMarkNovel] = createMemberLikePage(PageType.BookMarkNovel, 'BookMarkNovelPage');
Pages[PageType.Home] = {
    PageTypeString: 'HomePage',
    CheckUrl: function (url) {
        return /https?:\/\/www.pixiv.net\/?$/.test(url) ||
            /https?:\/\/www.pixiv.net\/en\/?$/.test(url) ||
            /https?:\/\/www.pixiv.net\/illustration\/?$/.test(url) ||
            /https?:\/\/www.pixiv.net\/manga\/?$/.test(url) ||
            /https?:\/\/www.pixiv.net\/cate_r18\.php$/.test(url) ||
            /https?:\/\/www.pixiv.net\/en\/cate_r18\.php$/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let lis = findLiByImgTag();

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        if (this.private.returnMap) {
            let oldIds = new Set();
            $.each(this.private.returnMap.controlElements, (i, e) => {
                oldIds.add($(e).attr('illustId'));
            });
            $.each(returnMap.controlElements, (i, e) => {
                if (!oldIds.has($(e).attr('illustId'))) {
                    returnMap.forceUpdate = true;
                    return false;
                }
            });
        }

        this.private.returnMap = returnMap;

        // 全尺寸缩略图
        if (g_settings.fullSizeThumb) {
            if (!this.private.returnMap.loadingComplete) {
                return;
            }
            replaceThumbCommon(this.private.returnMap.controlElements);
        }

        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
Pages[PageType.Ranking] = {
    PageTypeString: 'RankingPage',
    CheckUrl: function (url) {
        return /^https?:\/\/www.pixiv.net\/ranking.php.*/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let lis = findLiByImgTag();

        processElementListCommon(lis, (e) => $(e.children().get(1)));
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
Pages[PageType.NewIllust] = {
    PageTypeString: 'NewIllustPage',
    CheckUrl: function (url) {
        return /^https?:\/\/www.pixiv.net\/new_illust.php.*/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let lis = findLiByImgTag();

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;

        // 全尺寸缩略图
        if (g_settings.fullSizeThumb) {
            if (!this.private.returnMap.loadingComplete) {
                return;
            }
            replaceThumbCommon(this.private.returnMap.controlElements);
        }

        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
Pages[PageType.R18] = {
    PageTypeString: 'R18Page',
    CheckUrl: function (url) {
        return /^https?:\/\/www.pixiv.net\/cate_r18.php.*/.test(url);
    },
    ProcessPageElements: function () {
        //
    },
    GetToolBar: function () {
        //
    },
    HasAutoLoad: false,
};
Pages[PageType.BookMark] = {
    PageTypeString: 'BookMarkPage',
    CheckUrl: function (url) {
        return /^https:\/\/www.pixiv.net\/bookmark.php\/?$/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let images = $('.image-item');
        iLog.d('Found images, length: ' + images.length);
        iLog.d(images);

        images.each(function (i, e) {
            let _this = $(e);

            let work = _this.find('._work');
            if (work.length === 0) {
                iLog.w('Can not found ._work, skip this.');
                return;
            }

            let ctlAttrs = {
                illustId: 0,
                illustType: 0,
                pageCount: 1,
            };

            let href = work.attr('href');
            if (href == null || href === '') {
                iLog.w('Can not found illust id, skip this.');
                return;
            }

            let matched = href.match(/artworks\/(\d+)/);
            if (matched) {
                ctlAttrs.illustId = matched[1];
            } else {
                iLog.w('Can not found illust id, skip this.');
                return;
            }

            if (work.hasClass('multiple')) {
                ctlAttrs.pageCount = _this.find('.page-count').find('span').text();
            }

            if (work.hasClass('ugoku-illust')) {
                ctlAttrs.illustType = 2;
            }

            // 添加 attr
            let control = _this.children('a:first');
            control.attr({
                'illustId': ctlAttrs.illustId,
                'illustType': ctlAttrs.illustType,
                'pageCount': ctlAttrs.pageCount
            });

            returnMap.controlElements.push(control.get(0));
        });

        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarOld();
    },
    HasAutoLoad: false,
    private: {
        returnMap: null,
    },
};
Pages[PageType.Stacc] = {
    PageTypeString: 'StaccPage',
    CheckUrl: function (url) {
        return /^https:\/\/www.pixiv.net\/stacc.*/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let works = $('._work');

        iLog.d('Found .work, length: ' + works.length);
        iLog.d(works);

        works.each(function (i, e) {
            let _this = $(e);

            let ctlAttrs = {
                illustId: 0,
                illustType: 0,
                pageCount: 1,
            };

            let href = _this.attr('href');

            if (href == null || href === '') {
                iLog.w('Can not found illust id, skip this.');
                return;
            }

            let matched = href.match(/illust_id=(\d+)/);
            if (matched) {
                ctlAttrs.illustId = matched[1];
            } else {
                iLog.w('Can not found illust id, skip this.');
                return;
            }

            if (_this.hasClass('multiple')) {
                ctlAttrs.pageCount = _this.find('.page-count').find('span').text();
            }

            if (_this.hasClass('ugoku-illust')) {
                ctlAttrs.illustType = 2;
            }

            // 添加 attr
            _this.attr({
                'illustId': ctlAttrs.illustId,
                'illustType': ctlAttrs.illustType,
                'pageCount': ctlAttrs.pageCount
            });

            returnMap.controlElements.push(e);
        });

        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarOld();
    },
    HasAutoLoad: true,
    private: {
        returnMap: null,
    },
};
Pages[PageType.Artwork] = {
    PageTypeString: 'ArtworkPage',
    CheckUrl: function (url) {
        return /^https:\/\/www.pixiv.net\/artworks\/.*/.test(url) ||
            /^https:\/\/www.pixiv.net\/en\/artworks\/.*/.test(url)
    },
    ProcessPageElements: function () {
        let canvas = $('main').find('figure').find('canvas');
        if ($('main').find('figure').find('canvas').length > 0) {
            this.private.needProcess = true;
            canvas.addClass('pp-canvas');
        }

        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let lis = findLiByImgTag();

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        returnMap.loadingComplete = true;

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;

        // 全尺寸缩略图
        if (g_settings.fullSizeThumb) {
            if (!this.private.returnMap.loadingComplete) {
                return;
            }
            replaceThumbCommon(this.private.returnMap.controlElements);
        }

        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    HasAutoLoad: true,
    Work: function () {
        function AddDownloadButton() {
            if (!g_settings.enableAnimeDownload) {
                return;
            }

            // 普通模式，只需要添加下载按钮到内嵌模式的 div 里
            let button = $('.pp-canvas').parent().find('button');
            if (button.length == 0) {
                setTimeout(AddDownloadButton, 1000);
                return;
            }

            let offsetToOffsetTop = parseInt($('header').css('height')) +
                parseInt($('header').css('padding-top')) + parseInt($('header').css('padding-bottom')) +
                parseInt($('header').css('margin-top')) + parseInt($('header').css('margin-bottom')) +
                parseInt($('header').css('border-bottom-width')) + parseInt($('header').css('border-top-width'));

            let cloneButton = button.clone().css({ 'bottom': '50px', 'padding': 0, 'width': '48px', 'height': '48px', 'opacity': '0.4', 'cursor': 'pointer' });
            cloneButton.get(0).innerHTML = '<svg viewBox="0 0 120 120" style="width: 40px; height: 40px; stroke-width: 10; stroke-linecap: round; stroke-linejoin: round; border-radius: 24px; background-color: black; stroke: limegreen; fill: none;" class="_3Fo0Hjg"><polyline points="60,30 60,90"></polyline><polyline points="30,60 60,90 90,60"></polyline></svg></button>';

            function MoveButton() {
                function getOffset(e) {
                    if (e.offsetParent) {
                        let offset = getOffset(e.offsetParent);
                        return {
                            offsetTop: e.offsetTop + offset.offsetTop,
                            offsetLeft: e.offsetLeft + offset.offsetLeft,
                        };
                    } else {
                        return {
                            offsetTop: e.offsetTop,
                            offsetLeft: e.offsetLeft,
                        };
                    }
                }
            }

            MoveButton();
            $(window).on('resize', MoveButton);
            button.after(cloneButton);

            cloneButton.mouseover(function () {
                $(this).css('opacity', '0.2');
            }).mouseleave(function () {
                $(this).css('opacity', '0.4');
            }).click(function () {
                let illustId = '';

                let matched = location.href.match(/artworks\/(\d+)/);
                if (matched) {
                    illustId = matched[1];
                    iLog.i('IllustId=' + illustId);
                } else {
                    iLog.e('Can not found illust id!');
                    return;
                }

                $.ajax(g_getUgoiraUrl.replace('#id#', illustId), {
                    method: 'GET',
                    success: function (json) {
                        iLog.d(json);

                        if (json.error == true) {
                            iLog.e('Server response an error: ' + json.message);
                            return;
                        }

                        // 因为浏览器会拦截不同域的 open 操作，绕一下
                        let newWindow = window.open('_blank');
                        newWindow.location = json.body.originalSrc;
                    },
                    error: function () {
                        iLog.e('Request zip file failed!');
                    }
                });
            });
        }

        if (this.private.needProcess) {
            setTimeout(AddDownloadButton, 1000);
        }
    },
    private: {
        needProcess: false,
        returnMap: null,
    },
};
Pages[PageType.NovelSearch] = {
    PageTypeString: 'NovelSearchPage',
    CheckUrl: function (url) {
        return /^https?:\/\/www\.pixiv\.net\/(en\/)?search\?.*type=novel/.test(url) ||
            /^https?:\/\/www\.pixiv\.net\/(en\/)?tags\/.*\/novels/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };
        let worksContent = $('[data-ga4-label="works_content"]');
        if (worksContent.length > 0) {
            returnMap.loadingComplete = true;
        } else {
            let ul = $('section:first').find('ul:first');
            if (ul.length > 0 && ul.children().length > 0) {
                returnMap.loadingComplete = true;
            }
        }
        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    GetPageSelector: function () {
        let nav = $('[data-ga4-label="works_content"]').next('nav');
        if (nav.length > 0) return nav;
        return $('section:first').find('nav:first');
    },
    HasAutoLoad: false,
    private: {
        returnMap: null,
    },
}
Pages[PageType.SearchTop] = {
    PageTypeString: 'SearchTopPage',
    CheckUrl: function (url) {
        return /^https?:\/\/www.pixiv.net(\/en)?\/tags\/[^/*]/.test(url);
    },
    ProcessPageElements: function () {
        let returnMap = {
            loadingComplete: false,
            controlElements: [],
        };

        let sections = $('section');
        iLog.d('Page has ' + sections.length + ' <section>.');
        iLog.d(sections);

        let premiumSectionIndex = -1;
        let resultSectionIndex = 0;
        if (sections.length == 0) {
            iLog.e('No suitable <section>!');
            return returnMap;
        }

        if (sections.length > 1) {
            premiumSectionIndex = 0;
            resultSectionIndex = 1;
        }

        iLog.v('premium: ' + premiumSectionIndex);
        iLog.v('result: ' + resultSectionIndex);

        let ul = $(sections[resultSectionIndex]).find('ul');
        let lis = ul.find('li').toArray();
        if (premiumSectionIndex != -1) {
            let lis2 = $(sections[premiumSectionIndex]).find('ul').find('li');
            lis = lis.concat(lis2.toArray());
        }

        if (premiumSectionIndex != -1) {
            let aside = $(sections[premiumSectionIndex]).find('aside');
            $.each(aside.children(), (i, e) => {
                if (e.tagName.toLowerCase() != 'ul') {
                    e.remove();
                } else {
                    $(e).css('-webkit-mask', '0');
                }
            });
            aside.next().remove();
        }

        processElementListCommon(lis);
        returnMap.controlElements = $('.pp-control');
        this.private.pageSelector = ul.next().get(0);
        // fix: 除了“顶部”，“插画”、“漫画”的页选择器挪到了外面，兼容这种情况
        if (this.private.pageSelector == null) {
            this.private.pageSelector = ul.parent().next().get(0);
        }
        returnMap.loadingComplete = true;
        this.private.imageListConrainer = ul.get(0);

        iLog.d('Process page elements complete.');
        iLog.d(returnMap);

        this.private.returnMap = returnMap;
        return returnMap;
    },
    GetProcessedPageElements: function () {
        if (this.private.returnMap == null) {
            return this.ProcessPageElements();
        }
        return this.private.returnMap;
    },
    GetToolBar: function () {
        return findToolbarCommon();
    },
    // 搜索页有 lazyload，不开排序的情况下，最后几张图片可能会无法预览。这里把它当做自动加载处理
    HasAutoLoad: false,
    GetImageListContainer: function () {
        return this.private.imageListConrainer;
    },
    GetFirstImageElement: function () {
        return $(this.private.imageListConrainer).find('li').get(0);
    },
    GetPageSelector: function () {
        return this.private.pageSelector;
    },
    private: {
        imageListContainer: null,
        pageSelector: null,
        returnMap: null,
    },
};

function CheckUrlTest() {
    let urls = [
        'http://www.pixiv.net',
        'http://www.pixiv.net',
        'https://www.pixiv.net',
        'https://www.pixiv.net/',
        'https://www.pixiv.net/?lang=en',
        'https://www.pixiv.net/search.php?s_mode=s_tag&word=miku',
        'https://www.pixiv.net/search.php?word=VOCALOID&s_mode=s_tag_full',
        'https://www.pixiv.net/discovery',
        'https://www.pixiv.net/discovery?x=1',
        'https://www.pixiv.net/member.php?id=3207350',
        'https://www.pixiv.net/member_illust.php?id=3207350&type=illust',
        'https://www.pixiv.net/bookmark.php?id=3207350&rest=show',
        'https://www.pixiv.net/ranking.php?mode=daily&content=ugoira',
        'https://www.pixiv.net/ranking.php?mode=daily',
        'https://www.pixiv.net/new_illust.php',
        'https://www.pixiv.net/new_illust.php?x=1',
        'https://www.pixiv.net/cate_r18.php',
        'https://www.pixiv.net/cate_r18.php?x=1',
        'https://www.pixiv.net/bookmark.php',
        'https://www.pixiv.net/bookmark.php?x=1',
        'https://www.pixiv.net/stacc?mode=unify',
        'https://www.pixiv.net/artworks/77996773',
        'https://www.pixiv.net/artworks/77996773#preview',
        'https://www.pixiv.net/tags/miku/novels',
        'https://www.pixiv.net/search?q=miku&type=novel',
        // 新页面类型测试地址
        'https://www.pixiv.net/users/648285',
        'https://www.pixiv.net/users/648285/artworks',
        'https://www.pixiv.net/users/648285/illustrations',
        'https://www.pixiv.net/users/648285/manga',
        'https://www.pixiv.net/users/648285/novels',
        'https://www.pixiv.net/users/648285/bookmarks/artworks',
        'https://www.pixiv.net/users/648285/bookmarks/novels',
    ];

    for (let j = 0; j < urls.length; j++) {
        for (let i = 0; i < PageType.PageTypeCount; i++) {
            // PageTypeCount 可能先于 Pages 的对应条目扩充，缺项跳过而不是抛异常。
            if (!Pages[i]) {
                continue;
            }
            if (Pages[i].CheckUrl(urls[j])) {
                console.log(urls[j]);
                console.log('[' + j + '] is ' + Pages[i].PageTypeString);
            }
        }
    }
}
/* ---------------------------------------- scroll_lock ---------------------------------------- */
function preventDefault(e) {
    e.preventDefault();
}

const wheelOpt = { passive: false };
const wheelEvent = 'onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel';

function disableScroll() {
    window.addEventListener(wheelEvent, preventDefault, wheelOpt);
}
function enableScroll() {
    window.removeEventListener(wheelEvent, preventDefault, wheelOpt);
}

/* ---------------------------------------- 配置 ---------------------------------------- */
function gmcBuildFrame() {
    iLog.d('gmcBuildFrame()');

    let div = $('<div id="gmc" class="hidden"></div>');
    let frame = $('<div id="gmc-frame"></div>');
    div.append(frame);
    $('body').append(div);

    gmcBuildStyle();

    return frame.get(0);
}
function gmcBuildStyle() {
    iLog.d('gmcBuildStyle()');

    const gmcFrameStyle = document.createElement('style');
    gmcFrameStyle.textContent += `
      /* Modal */

      #gmc
      {
        display: inline-flex !important;
        justify-content: center !important;
        align-items: center !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        z-index: 9999;
        background: none !important;

        pointer-events: none;
      }

      #gmc.hidden
      {
        display: none !important;
      }

      #gmc-frame
      {
        font-family: -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji";
        text-align: left;

        inset: initial !important;
        border: none !important;
        max-height: initial !important;
        max-width: initial !important;
        opacity: 1 !important;
        position: static !important;
        z-index: initial !important;

        width: 85% !important;
        height: 75% !important;
        overflow-y: auto !important;

        border: none !important;
        border-radius: 0.375rem !important;

        pointer-events: auto;
      }

      /* 分组布局为两列网格。设置与预览两组各占整行，其后三行依次为搜索页、用户页、收藏页，
         每行左为插画漫画组、右为同一页面的小说组。上游以浮动按 section_1 至 section_4 逐个编号排列，
         排序拆为六组后分组增至八个，编号与位置不再对应，因此改用网格，不再依赖分组编号。 */
      #gmc-frame_wrapper
      {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: 2%;
        align-items: start;
        padding: 2rem !important;
      }

      #gmc-frame_wrapper > *
      {
        grid-column: 1 / -1;
      }

      /* Sections */

      #gmc-frame #gmc-frame_section_0
      {
        width: 100%;
        border-radius: 6px;
        display: table;
      }

      #gmc-frame #gmc-frame_section_1
      {
        margin-top: 2rem;
        border-radius: 6px;
        box-sizing: border-box;
      }

      #gmc-frame #gmc-frame_section_2,
      #gmc-frame #gmc-frame_section_3,
      #gmc-frame #gmc-frame_section_4,
      #gmc-frame #gmc-frame_section_5,
      #gmc-frame #gmc-frame_section_6,
      #gmc-frame #gmc-frame_section_7
      {
        grid-column: auto;
        margin-top: 2rem;
        border-radius: 6px;
        box-sizing: border-box;
      }

      /* 小说组沿用上游小说分组的条目分隔样式 */
      #gmc-frame #gmc-frame_section_3 .config_var:not(:last-child),
      #gmc-frame #gmc-frame_section_5 .config_var:not(:last-child),
      #gmc-frame #gmc-frame_section_7 .config_var:not(:last-child)
      {
        padding-bottom: 1rem;
      }

      /* Fields */

      #gmc-frame .config_header
      {
        font-size: 2em;
        font-weight: 400;
        line-height: 1.25;

        padding-bottom: 0.3em;
        margin-bottom: 16px;
      }

      #gmc-frame #gmc-frame_type_var
      {
        display: inline-flex;
      }

      #gmc-frame .section_header
      {
        font-size: 1.5em;
        font-weight: 600;
        line-height: 1.25;

        margin-bottom: 16px;
        padding: 1rem 1.5rem;
      }

      #gmc-frame .section_desc,
      #gmc-frame h3
      {
        background: none;
        border: none;
        font-size: 1.25em;

        margin-bottom: 16px;
        font-weight: 600;
        line-height: 1.25;
        text-align: left;
      }

      #gmc-frame .config_var
      {
        padding: 0rem 1.5rem;
        margin-bottom: 1rem;
        display: flex;
      }

      #gmc-frame .config_var[id*='flipCreateInbox_var'],
      #gmc-frame .config_var[id*='flipIssuesPullRequests_var']
      {
        display: flex;
      }

      #gmc-frame .field_label
      {
        font-weight: 600;
        margin-right: 0.5rem;
      }

      #gmc-frame .field_label,
      #gmc-frame .gmc-label
      {
        width: 15vw;
      }

      #gmc-frame .radio_label:not(:last-child)
      {
        margin-right: 4rem;
      }

      #gmc-frame .radio_label
      {
        line-height: 17px;
      }

      #gmc-frame .gmc-label
      {
        display: table-caption;
        line-height: 17px;
      }

      #gmc-frame input[type="radio"]
      {
        appearance: none;
        border-style: solid;
        cursor: pointer;
        height: 1rem;
        place-content: center;
        position: relative;
        width: 1rem;
        border-radius: 624rem;
        transition: background-color 0s ease 0s, border-color 80ms cubic-bezier(0.33, 1, 0.68, 1) 0s;
        margin-right: 0.5rem;
        flex: none;
      }

      #gmc-frame input[type="checkbox"]
      {
        appearance: none;
        border-style: solid;
        border-width: 1px;
        cursor: pointer;
        place-content: center;
        position: relative;
        height: 17px;
        width: 17px;
        border-radius: 3px;
        transition: background-color 0s ease 0s, border-color 80ms cubic-bezier(0.33, 1, 0.68, 1) 0s;
      }

      #gmc-frame #gmc-frame_field_type
      {
        display: flex;
      }

      #gmc-frame input[type="radio"]:checked
      {
        border-width: 0.25rem;
      }

      #gmc-frame input[type="radio"]:checked,
      #gmc-frame .gmc-checkbox:checked
      {
        border-color: #2f81f7;
      }

      #gmc-frame .gmc-checkbox:checked
      {
        background-color: #2f81f7;
      }

      #gmc-frame .gmc-checkbox:checked::before
      {
        visibility: visible;
        transition: visibility 0s linear 0s;
      }

      #gmc-frame .gmc-checkbox::before,
      #gmc-frame .gmc-checkbox:indeterminate::before
      {
        animation: 80ms cubic-bezier(0.65, 0, 0.35, 1) 80ms 1 normal forwards running checkmarkIn;
      }

      #gmc-frame .gmc-checkbox::before
      {
        width: 1rem;
        height: 1rem;
        visibility: hidden;
        content: "";
        background-color: #FFFFFF;
        clip-path: inset(0);
        -webkit-mask-image: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOSIgdmlld0JveD0iMCAwIDEyIDkiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTEuNzgwMyAwLjIxOTYyNUMxMS45MjEgMC4zNjA0MjcgMTIgMC41NTEzMDUgMTIgMC43NTAzMTNDMTIgMC45NDkzMjEgMTEuOTIxIDEuMTQwMTkgMTEuNzgwMyAxLjI4MUw0LjUxODYgOC41NDA0MkM0LjM3Nzc1IDguNjgxIDQuMTg2ODIgOC43NiAzLjk4Nzc0IDguNzZDMy43ODg2NyA4Ljc2IDMuNTk3NzMgOC42ODEgMy40NTY4OSA4LjU0MDQyTDAuMjAxNjIyIDUuMjg2MkMwLjA2ODkyNzcgNS4xNDM4MyAtMC4wMDMzMDkwNSA0Ljk1NTU1IDAuMDAwMTE2NDkzIDQuNzYwOThDMC4wMDM1NTIwNSA0LjU2NjQzIDAuMDgyMzg5NCA0LjM4MDgxIDAuMjIwMDMyIDQuMjQzMjFDMC4zNTc2NjUgNC4xMDU2MiAwLjU0MzM1NSA0LjAyNjgxIDAuNzM3OTcgNC4wMjMzOEMwLjkzMjU4NCA0LjAxOTk0IDEuMTIwOTMgNC4wOTIxNyAxLjI2MzM0IDQuMjI0ODJMMy45ODc3NCA2Ljk0ODM1TDEwLjcxODYgMC4yMTk2MjVDMTAuODU5NSAwLjA3ODk5MjMgMTEuMDUwNCAwIDExLjI0OTUgMEMxMS40NDg1IDAgMTEuNjM5NSAwLjA3ODk5MjMgMTEuNzgwMyAwLjIxOTYyNVoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=");
        -webkit-mask-size: 75%;
        -webkit-mask-repeat: no-repeat;
        -webkit-mask-position: center center;
        display: block;
      }

      #gmc-frame .gmc-checkbox
      {
        appearance: none;
        border-style: solid;
        border-width: 1px;
        cursor: pointer;

        height: var(--base-size-16,16px);
        margin: 0.125rem 0px 0px;
        place-content: center;
        position: relative;
        width: var(--base-size-16,16px);
        border-radius: 3px;
        transition: background-color 0s ease 0s, border-color 80ms cubic-bezier(0.33, 1, 0.68, 1) 0s;
      }

      #gmc-frame input
      {
        color: fieldtext;
        letter-spacing: normal;
        word-spacing: normal;
        text-transform: none;
        text-indent: 0px;
        text-shadow: none;
        display: inline-block;
        text-align: start;
        appearance: auto;
        -webkit-rtl-ordering: logical;
      }

      #gmc-frame .gmc-checkbox:checked
      {
        transition: background-color 0s ease 0s, border-color 80ms cubic-bezier(0.32, 0, 0.67, 0) 0ms;
      }

      #gmc-frame input[type="text"],
      #gmc-frame textarea,
      #gmc-frame select
      {
        padding: 5px 12px;
        border-radius: 6px;
      }

      #gmc-frame input[type="text"]:focus,
      #gmc-frame textarea:focus,
      #gmc-frame select:focus
      {
        border-color: #2f81f7;
        outline: 1px solid #2f81f7;
      }

      #gmc-frame svg
      {
        height: 17px;
        width: 17px;
        margin-left: 0.5rem;
      }

      #gmc small
      {
        font-size: x-small;
        font-weight: 600;
        margin-left: 3px;
      }

      /* Button bar */

      #gmc-frame #gmc-frame_buttons_holder
      {
        position: fixed;
        width: 85%;
        text-align: right;

        left: 50%;
        bottom: 2%;
        transform: translate(-50%, 0%);
        padding: 1rem;

        border-radius: 0.375rem;

        display: flex;
        align-items: center;
      }

      #gmc-frame #gmc-frame_buttons_holder .left-aligned
      {
        order: 1;
        margin-right: auto;
      }

      #gmc-frame #gmc-frame_buttons_holder > *
      {
        order: 2;
      }

      #gmc-frame .saveclose_buttons
      {
        margin-left: 0.5rem;
      }

      #gmc-frame [type=button],
      #gmc-frame .saveclose_buttons
      {
        position: relative;
        display: inline-block;
        padding: 5px 16px;
        font-size: 14px;
        font-weight: 500;
        line-height: 20px;
        white-space: nowrap;
        vertical-align: middle;
        cursor: pointer;
        -webkit-user-select: none;
        user-select: none;
        border: 1px solid;
        border-radius: 6px;
        -webkit-appearance: none;
        appearance: none;

        font-family: -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji";
      }

      @keyframes fadeOut
      {
        from {
          opacity: 1;
        }
        to {
          opacity: 0;
        }
      }

      #gmc-saved
      {
        display: none;
        margin-right: 10px;
        animation: fadeOut 0.75s ease 2s forwards;
      }

        #gmc-frame
        {
          background-color: #F6F8FA;
          color: #1F2328;
          box-shadow: 0 0 0 1px #D0D7DE, 0 16px 32px rgba(1,4,9,0.2) !important;
        }

        #gmc-frame .section_header_holder
        {
          background-color: #FFFFFF;
          border: 1px solid #D0D7DE;
        }

        #gmc-frame_buttons_holder
        {
          background-color: #FFFFFF;
          box-shadow: 0 0 0 1px #D0D7DE, 0 16px 32px rgba(1,4,9,0.2) !important;
        }

        #gmc-frame input[type="text"],
        #gmc-frame textarea,
        #gmc-frame select
        {
          border: 1px solid #D0D7DE;
        }

        #gmc-frame select
        {
          background-color: #F6F8FA;
        }

        #gmc-frame select:hover
        {
          background-color: #F3F4F6;
          border-color: #1F232826;
        }

        #gmc-frame input[type="text"],
        #gmc-frame textarea
        {
          background-color: #F6F8FA;
          color: #1F2328;
        }

        #gmc-frame input[type="text"]:focus,
        #gmc-frame textarea:focus
        {
          background-color: #FFFFFF;
        }

        #gmc-frame [type=button],
        #gmc-frame .saveclose_buttons
        {
          background-color: #f6f8fa;
          border-color: #1f232826;
          box-shadow: 0 1px 0 rgba(31,35,40,0.04), inset 0 1px 0 rgba(255,255,255,0.25);
          color: #24292f;
        }

        #gmc-frame [type=button]:hover,
        #gmc-frame .saveclose_buttons:hover
        {
          background-color: #f3f4f6;
          border-color: #1f232826;
        }

        #gmc-frame .gmc-checkbox
        {
          border-color: #6E7781;
        }

        #gmc-frame input[type="radio"]
        {
          color: #6E7781;
        }

        #gmc-frame svg
        {
          fill: #000000;
        }

        #gmc-frame .section_header
        {
          border-bottom: 1px solid #D0D7DE;
        }

        #gmc-frame #gmc-frame_section_3 .config_var:not(:last-child),
        #gmc-frame #gmc-frame_section_5 .config_var:not(:last-child),
        #gmc-frame #gmc-frame_section_7 .config_var:not(:last-child)
        {
          border-bottom: 1px solid #D0D7DE;
        }

        #gmc-frame #gmc-frame_saveBtn
        {
          background-color: #1F883D;
          border-color: rgba(31, 35, 40, 0.15);
          box-shadow: rgba(31, 35, 40, 0.1) 0px 1px 0px;
          color: #FFFFFF;
        }

        #gmc-frame #gmc-frame_saveBtn:hover
        {
          background-color: rgb(26, 127, 55);
        }

        #gmc-saved
        {
          color: #1a7f37;
        }

        #gmc-saved svg path
        {
          fill: #1a7f37;
        }

        #gmc-frame .reset_holder {
          display: none;
        }

        #gmc-frame_illustSearchHideByTagList_var,
        #gmc-frame_illustMemberHideByTagList_var,
        #gmc-frame_illustBookmarkHideByTagList_var,
        #gmc-frame_settingsSchemaVersion_var {
            display: none !important;
        }
      `;
    document.head.appendChild(gmcFrameStyle);
}
function gmcInitialized() {
    iLog.d('gmcInitialized()');

    GMC.css.basic = '';

    UpdateLogLevel();
    StartLoad();
}
// 设置面板和列表共用互斥行为。旧配置同时开启两项时优先隐藏 AI，避免清空整页。
function bindAiOptions(hide, only, refresh) {
    if (hide.prop('checked')) only.prop('checked', false);
    for (const [current, other] of [[hide, only], [only, hide]]) {
        current.off('change.ppAi').on('change.ppAi', function () {
            if (this.checked) other.prop('checked', false);
            if (refresh) refresh();
        });
    }
}
// 容量与取数接口一致。末页、屏蔽和去重都会使实际数量减少。
function worksPerPage(content, page) {
    if (content === 'novel') return 30;
    return page === 'Search' ? 60 : 48;
}

function listPageRange(first, total, size, limit = Infinity) {
    if (!Number.isSafeInteger(total) || total < 0) return null;
    return { first, total, lastPage: Math.min(Math.ceil(total / size), limit) };
}

function searchPageRange(content, first, { total, lastPage, data }) {
    if (total === 0 && data?.length) return null;
    // 2026-12-28 实测，插画和小说搜索最多开放 1000 页。用户页和收藏页独立分页。
    const limit = Number.isSafeInteger(lastPage) && lastPage > 0 ? lastPage : 1000;
    return listPageRange(first, total, worksPerPage(content, 'Search'), limit);
}

function getCurrentPage() {
    const page = Number(new URLSearchParams(location.search).get('p'));
    return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

// 排序前读取当前列表的标题。收藏页只有选中的作品类型显示数量，另一项是切换链接。
function readPageRange(content, page, anchor) {
    let count;
    if (page === 'Search') {
        // 关键词搜索的标题区显示“按标签搜索”，作品总数在列表上方。
        count = document.querySelector('[data-ga4-label="works_content"] > div:first-child > div:first-child > span:first-child > span') ||
            document.querySelector('[data-ga4-label="keyword_details"] > div > span:first-child');
    } else if (page === 'Bookmark') {
        const other = content === 'novel' ? 'artworks' : 'novels';
        for (const link of document.querySelectorAll('a[href*="/bookmarks/' + other + '"]')) {
            count = link.parentElement.querySelector(':scope > span .rounded-oval');
            if (count) break;
        }
    } else {
        // 用户主页可能同时展示多个作品区，优先使用当前网格最近的标题。
        for (let parent = anchor?.parentElement; parent && !count; parent = parent.parentElement) {
            count = parent.querySelector('h2 + div > div > span');
        }
    }
    const text = count?.textContent.trim();
    if (!text || !/^(?:\d+|\d{1,3}(?:[,，.\s]\d{3})+)$/.test(text)) return null;
    const total = Number(text.replace(/\D/g, ''));
    if (page === 'Search') return searchPageRange(content, getCurrentPage(), { total });
    return listPageRange(getCurrentPage(), total, worksPerPage(content, page));
}

function renderPageChoices(choices, input, range, size, page) {
    choices.empty();
    function addChoice(pages, text) {
        const button = $('<button type="button"></button>').val(pages).text(text);
        button.on('click', () => input.val(pages).trigger('input'));
        choices.append(button);
    }
    const remaining = range ? range.lastPage - range.first + 1 : Infinity;
    const presets = page === 'Search' || page === 'Bookmark' ? [5, 10, 15, 20, 30] : [5, 10, 15];
    for (const pages of presets) {
        if (pages < remaining) addChoice(pages, pages);
    }
    if (!range || remaining <= 0) return;
    let captions;
    if (range.first > 1) {
        captions = ['剩余 %1 页', '%1 pages left', 'Осталось стр. (%1)', '残り %1 ページ'];
    } else if (range.total > range.lastPage * size) {
        captions = ['前 %1 页', 'First %1 pages', 'Первые стр. (%1)', '先頭 %1 ページ'];
    } else {
        captions = ['全部 %1 页', 'All %1 pages', 'Все стр. (%1)', '全 %1 ページ'];
    }
    addChoice(remaining, (captions[g_language] || captions[1]).replace('%1', remaining));
}

function bindWorkEstimate(input, output, content, page, choices, range) {
    const size = worksPerPage(content, page);
    const labels = ['最多 %1 件', 'Up to %1 works', 'До %1 работ', '最大 %1 件'];
    let available = Infinity;
    if (range) {
        const end = Math.min(range.total, range.lastPage * size);
        available = Math.max(0, end - (range.first - 1) * size);
    }
    if (choices) renderPageChoices(choices, input, range, size, page);
    let timer = null;
    function update() {
        timer = null;
        const pages = Number(input.val());
        const total = Math.min(available, pages * size);
        const valid = Number.isSafeInteger(pages) && pages > 0 && Number.isSafeInteger(total);
        output.text(valid ? (labels[g_language] || labels[1]).replace('%1', total.toLocaleString()) : '—');
        if (choices) {
            for (const button of choices.get(0).children) {
                button.setAttribute('aria-pressed', String(Number(button.value) === pages));
            }
        }
    }
    update();
    // 工具栏同步显示选中项，设置面板仍按秒合并连续输入。
    input.off('input.ppEstimate').on('input.ppEstimate', function () {
        if (choices) return update();
        if (timer === null) timer = setTimeout(update, 1000);
    });
}

function parseUserIds(raw) {
    const ids = String(raw ?? '').split(/[\s、，,|]+/).filter(Boolean);
    return ids.every(id => /^\d+$/.test(id)) ? ids : null;
}

function formatUserIds(raw) {
    return parseUserIds(raw)?.join('|') ?? raw;
}

function bindUserIdInput(input, onChange) {
    if (!input) return;
    const text = Texts[g_language];
    input.placeholder = input.title = text.setting_hideByUserPlaceholder;
    input.value = formatUserIds(input.value);
    $(input).off('.ppUserIds').on('paste.ppUserIds', function (event) {
        // 多行粘贴时保留 UID 之间的分隔，避免两行数字拼接。
        const paste = event.originalEvent?.clipboardData?.getData('text/plain');
        if (!paste || !/[\r\n]/.test(paste)) return;
        event.preventDefault();
        input.setRangeText(paste.replace(/[\r\n]+/g, ' '), input.selectionStart, input.selectionEnd, 'end');
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }).on('input.ppUserIds', function () {
        input.setCustomValidity('');
    }).on('blur.ppUserIds', function () {
        const ids = parseUserIds(input.value);
        input.setCustomValidity(ids ? '' : text.setting_userIdError);
        if (ids) input.value = ids.join('|');
        if (onChange) onChange();
    });
}

function validatePanelFilters(event) {
    for (const [content, page] of SORT_PROFILE_GROUPS) {
        const prefix = 'gmc-frame_field_' + content + page;
        const users = document.getElementById(prefix + 'HideByUserList');
        if (users) {
            const ids = parseUserIds(users.value);
            if (!ids || (!ids.length && document.getElementById(prefix + 'HideByUser')?.checked)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                users.setCustomValidity(Texts[g_language].setting_userIdError);
                users.reportValidity();
                return;
            }
            users.value = ids.join('|');
        }
        const lower = document.getElementById(prefix + 'FavFilter');
        const upper = document.getElementById(prefix + 'FavMax');
        if (!lower || !upper) continue;
        const error = invalidBookmarkBound(lower.value.trim() || '0', upper.value.trim() || '0');
        if (!error) continue;
        event.preventDefault();
        event.stopImmediatePropagation();
        const field = error === 'favMax' ? upper : lower;
        field.setCustomValidity(Texts[g_language].setting_rangeError);
        field.reportValidity();
        field.setCustomValidity('');
        return;
    }
}

function gmcOpened() {
    iLog.d('gmcOpened()');

    $('#gmc').removeClass('hidden');
    $('#gmc-frame_saveBtn').text(Texts[g_language].setting_save);
    $('#gmc-frame_closeBtn').text(Texts[g_language].setting_close);

    function updateCheckboxes() {
        iLog.d('updateCheckboxes()');

        const checkboxes = $('#gmc-frame input[type="checkbox"]');

        if (checkboxes.length > 0) {
            checkboxes.addClass('gmc-checkbox');
            // 设置面板中 0 代表关闭，非零上限与列表输入框使用同一校验。
            const save = document.getElementById('gmc-frame_saveBtn');
            if (save) save.addEventListener('click', validatePanelFilters, true);
            for (const [content, page] of SORT_PROFILE_GROUPS) {
                const prefix = '#gmc-frame_' + content + page;
                bindUserIdInput($(prefix + 'HideByUserList_var input').get(0));
                const hide = $(prefix + 'AiFilter_var input[type=checkbox]');
                const only = $(prefix + 'AiOnly_var input[type=checkbox]');
                bindAiOptions(hide, only);
                const pageInput = $(prefix + 'PageCount_var input');
                if (pageInput.length) {
                    const row = $(prefix + 'PageCount_var');
                    // 将输入框和数量提示放在同一行，窄面板中二者一起换行。
                    let pair = row.children('.pp-page-pair');
                    if (!pair.length) {
                        pair = $('<div class="pp-page-pair"></div>')
                            .css({ display: 'inline-flex', alignItems: 'center', gap: '8px', maxWidth: '100%' });
                        row.css('flex-wrap', 'wrap').append(pair);
                        pageInput.css({ width: '6em', minWidth: 0, boxSizing: 'border-box' });
                        const output = $('<span class="pp-page-estimate" aria-live="polite"></span>')
                            .css({ whiteSpace: 'nowrap', color: '#474747', fontVariantNumeric: 'tabular-nums' });
                        pair.append(pageInput, output);
                        bindWorkEstimate(pageInput, output, content, page);
                    }
                }
            }
        } else {
            setTimeout(updateCheckboxes, 100);
        }
    }

    updateCheckboxes();
}
function gmcSaved() {
    iLog.d('gmcSaved()');

    // lang
    let lang = GMC.get('lang');
    let settingsLang;
    if (lang == 'Auto') {
        settingsLang = Lang.auto;
    } else if (lang == '简体中文') {
        settingsLang = Lang.zh_CN;
    } else if (lang == 'English') {
        settingsLang = Lang.en_US;
    } else if (lang == 'Русский язык') {
        settingsLang = Lang.ru_RU;
    } else if (lang == '日本語') {
        settingsLang = Lang.ja_JP;
    }
    SetLocalStorage('PixivPreviewLang', settingsLang);

    location.href = location.href;
}
function gmcClosed() {
    iLog.d('gmcClosed()');
}
// 六组排序设置的字段定义。插画漫画组 14 项，另含一项仅供迁移的隐藏字段；小说组 11 项。
// GM_config 的字段 id 为「内容类型 + 页面 + 语义后缀」，例如 illustMemberPageCount。
// 运行期由 ConvertSettingsFromGMC 按当前页面选出一组，展开为上游沿用的扁平字段名，
// g_settings.pageCount 等既有读取点因此无需改动。
// 每项依次为：语义后缀、扁平字段名、GM_config 类型、默认值、标签键。默认值与上游一致。
const ILLUST_SORT_FIELDS = [
    ['Enable', 'enableSort', 'checkbox', true, 'setting_sort'],
    ['PageCount', 'pageCount', 'text', 3, 'setting_maxPage'],
    ['FavFilter', 'favFilter', 'text', 0, 'setting_hideWork'],
    ['FavMax', 'favMax', 'text', 0, 'setting_favMax'],
    ['AiFilter', 'aiFilter', 'checkbox', false, 'setting_hideAiWork'],
    ['AiOnly', 'aiOnly', 'checkbox', false, 'setting_onlyAiWork'],
    ['HideFavorite', 'hideFavorite', 'checkbox', false, 'setting_hideFav'],
    ['HideFollowed', 'hideFollowed', 'checkbox', false, 'setting_hideFollowed'],
    ['HideByTag', 'hideByTag', 'checkbox', false, 'setting_hideByTag'],
    ['HideByTagList', 'hideByTagList', 'hidden', '', 'setting_hideByTagPlaceholder'],
    ['HideByTagRegex', 'hideByTagRegex', 'text', '', 'setting_hideByTagPlaceholder'],
    ['HideByUser', 'hideByUser', 'checkbox', false, 'setting_hideByUser'],
    ['HideByUserList', 'hideByUserList', 'text', '', 'setting_hideByUserPlaceholder'],
    ['HideCountLessThan', 'hideCountLessThan', 'text', 0, 'setting_hideByCountLessThan'],
    ['HideCountMoreThan', 'hideCountMoreThan', 'text', 0, 'setting_hideByCountMoreThan'],
];
const NOVEL_SORT_FIELDS = [
    ['Enable', 'enableNovelSort', 'checkbox', true, 'setting_sort'],
    ['PageCount', 'novelPageCount', 'text', 3, 'setting_novelMaxPage'],
    ['FavFilter', 'novelFavFilter', 'text', 0, 'setting_novelHideWork'],
    ['FavMax', 'novelFavMax', 'text', 0, 'setting_favMax'],
    ['AiFilter', 'novelAiFilter', 'checkbox', false, 'setting_hideAiWork'],
    ['AiOnly', 'novelAiOnly', 'checkbox', false, 'setting_onlyAiWork'],
    ['HideFavorite', 'novelHideFavorite', 'checkbox', false, 'setting_novelHideFav'],
    ['HideByTag', 'novelHideByTag', 'checkbox', false, 'setting_hideByTag'],
    ['HideByTagRegex', 'novelHideByTagRegex', 'text', '', 'setting_hideByTagPlaceholder'],
    ['HideByUser', 'novelHideByUser', 'checkbox', false, 'setting_hideByUser'],
    ['HideByUserList', 'novelHideByUserList', 'text', '', 'setting_hideByUserPlaceholder'],
];
// 分组顺序即面板中的排列顺序。同一页面的插画漫画组与小说组相邻，在两列网格中并排为一行。
const SORT_PROFILE_GROUPS = [
    ['illust', 'Search', 'setting_sectionIllustSearch'],
    ['novel', 'Search', 'setting_sectionNovelSearch'],
    ['illust', 'Member', 'setting_sectionIllustMember'],
    ['novel', 'Member', 'setting_sectionNovelMember'],
    ['illust', 'Bookmark', 'setting_sectionIllustBookmark'],
    ['novel', 'Bookmark', 'setting_sectionNovelBookmark'],
];
// 设置结构的版本号，由隐藏字段 settingsSchemaVersion 记录。2 表示已完成向六组设置的迁移。
const SETTINGS_SCHEMA_VERSION = 2;
function buildSortFields() {
    let fields = {};
    SORT_PROFILE_GROUPS.forEach(function (group) {
        let defs = group[0] === 'illust' ? ILLUST_SORT_FIELDS : NOVEL_SORT_FIELDS;
        defs.forEach(function (d, i) {
            let field = {
                label: Texts[g_language][d[4]],
                type: d[2],
                default: d[3],
            };
            if (i === 0) {
                field.section = [Texts[g_language][group[2]]];
            }
            fields[group[0] + group[1] + d[0]] = field;
        });
    });
    return fields;
}
var GMC;
function gmcInit() {
    iLog.d('gmcInit()');

    GMC = new GM_config({
        id: 'gmc-frame',
        title: 'Pixiv Previewer Plus',
        events: {
            init: gmcInitialized,
            open: gmcOpened,
            save: gmcSaved,
            close: gmcClosed,
        },
        frame: gmcBuildFrame(),
        fields: Object.assign({
            lang: {
                label: Texts[g_language].setting_language,
                section: [
                    Texts[g_language].setting_settingSection,
                ],
                type: 'select',
                options: [
                    'Auto',
                    '简体中文',
                    'English',
                    'Русский язык',
                    '日本語',
                ],
                default: 'Auto',
            },
            // 设置结构版本号，隐藏字段。放在设置分组而非最后一个排序组内：
            // 分组末项的分隔样式按 :last-child 匹配，不感知 display: none，放在排序组末尾会让
            // 该组可见的最后一项多出一条分隔线。
            settingsSchemaVersion: {
                label: 'settingsSchemaVersion',
                type: 'hidden',
                default: 0,
            },
            fullSizeThumb: {
                label: Texts[g_language].sort_fullSizeThumb,
                type: 'checkbox',
                default: false,
            },
            linkBlank: {
                label: Texts[g_language].setting_blank,
                type: 'checkbox',
                default: true,
            },
            enableAnimeDownload: {
                label: Texts[g_language].setting_anime,
                type: 'checkbox',
                default: true,
            },
            // 按键翻页与收藏数并发与页面类型无关，由上游的排序分组移到设置分组，id 不变。
            pageByKey: {
                label: Texts[g_language].setting_turnPage,
                type: 'checkbox',
                default: false,
            },
            maxXhr: {
                label: Texts[g_language].setting_maxXhr,
                type: 'text',
                default: 64,
            },
            // 收藏数徽章为全局设置，不纳入六组排序配置。
            enableBookmarkCountBadge: {
                label: Texts[g_language].setting_bookmarkCountBadge,
                type: 'checkbox',
                default: true,
            },
            bookmarkCountCacheHours: {
                label: Texts[g_language].setting_bookmarkCountCacheHours,
                type: 'text',
                default: 24,
            },
            groupCacheHours: {
                label: Texts[g_language].setting_groupCache,
                type: 'select',
                options: ['0', '1', '24'],
                default: '0',
            },
            logLevel: {
                label: Texts[g_language].setting_logLevel,
                type: 'select',
                options: [
                    'error',
                    'warning',
                    'info',
                    'debug',
                ],
                default: 'info',
            },
            exportSettings: {
                label: Texts[g_language].setting_exportSettings,
                type: 'button',
                click: () => { exportSettingsToFile(); },
            },
            importSettings: {
                label: Texts[g_language].setting_importSettings,
                type: 'button',
                click: () => { importSettingsFromFile(); },
            },
            clearSettings: {
                label: Texts[g_language].setting_reset,
                type: 'button',
                click: () => {
                    // 上游此处写作 if (confirm(...)) return，判断反了：点「确定」不重置，
                    // 点「取消」反而清空全部设置。
                    if (!confirm(Texts[g_language].setting_resetHint)) {
                        return;
                    }
                    SetLocalStorage('gmc-frame', '');
                    location.href = location.href;
                },
            },
            clearFollowedUserCache: {
                label: Texts[g_language].setting_clearFollowingCache,
                type: 'button',
                click: () => {
                    let user_id = dataLayer[0].user_id;
                    SetLocalStorage('followingOfUid-' + user_id, null, -1);
                },
            },

            enablePreview: {
                label: Texts[g_language].setting_preview,
                section: [
                    Texts[g_language].setting_preview,
                ],
                type: 'checkbox',
                default: true,
            },
            enableAnimePreview: {
                label: Texts[g_language].setting_animePreview,
                type: 'checkbox',
                default: true,
            },
            original: {
                label: Texts[g_language].setting_origin,
                type: 'checkbox',
                default: false,
            },
            previewDelay: {
                label: Texts[g_language].setting_previewDelay,
                type: 'text',
                default: 200,
            },
            previewByKey: {
                label: Texts[g_language].setting_previewByKey,
                type: 'checkbox',
                default: false,
            },
            previewFullScreen: {
                label: Texts[g_language].setting_previewFullScreen,
                type: 'checkbox',
                default: false,
            },
            scrollLockWhenPreview: {
                label: Texts[g_language].setting_scrollLockWhenPreview,
                type: 'checkbox',
                default: true,
            },
        }, buildSortFields()),
    });
}

// 设置的导出与导入。设置文件为带信封的 JSON，settings 的键为 GM_config 字段 id。
// 缓存与版本提示标记不属于设置，不导出。三个纯函数不读取全局状态与时钟，便于离线测试。
const SETTINGS_EXPORT_FORMAT = 'pixiv-previewer-plus-settings';
const SETTINGS_EXPORT_FORMAT_VERSION = 1;
const SETTINGS_IMPORT_MIN_SCHEMA_VERSION = 2;
const SETTINGS_IMPORT_MAX_LENGTH = 1024 * 1024;
const SETTINGS_IMPORT_MAX_TEXT_LENGTH = 20000;
function isPlainSettingsObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
// 由 GMC.fields 得到以字段 id 为键的信息表。按钮与结构版本号字段不参与导出和导入。
function getSettingsFieldInfo(fields) {
    let info = Object.create(null);
    Object.keys(fields).forEach(function (id) {
        let field = fields[id];
        let settings = field.settings || {};
        info[id] = {
            type: settings.type,
            options: Array.isArray(settings.options) ? settings.options.slice() : [],
            isButton: settings.type === 'button' || field.save === false,
            reserved: id === 'settingsSchemaVersion',
        };
    });
    return info;
}
function buildSettingsExport(fieldInfo, getValue, meta) {
    let settings = {};
    Object.keys(fieldInfo).forEach(function (id) {
        if (fieldInfo[id].isButton || fieldInfo[id].reserved) {
            return;
        }
        settings[id] = getValue(id);
        if (id.endsWith('HideByUserList')) settings[id] = formatUserIds(settings[id]);
        // 上游 3.7.35 之前的设置以 1 与 0 表示复选框，迁移时原样保存，从未在面板中保存过的用户会一直保留这种取值。
        // 导入只接受布尔值，因此导出时规整，否则自己导出的文件会被拒绝。
        if (fieldInfo[id].type === 'checkbox' && typeof settings[id] === 'number') {
            settings[id] = settings[id] !== 0;
        }
    });
    return {
        format: SETTINGS_EXPORT_FORMAT,
        formatVersion: SETTINGS_EXPORT_FORMAT_VERSION,
        schemaVersion: meta.schemaVersion,
        scriptVersion: meta.scriptVersion,
        exportedAt: meta.exportedAt,
        settings: settings,
    };
}
// 校验全部通过后才返回 apply，写入因此是原子的。失败时 code 取 tooLarge、notJson、notSettingsFile、
// newerFormat、newerSchema、schemaMismatch、badValue 之一，badValue 另带出错字段 field。
function validateSettingsImport(text, fieldInfo, schemaVersion) {
    if (typeof text !== 'string' || text.length > SETTINGS_IMPORT_MAX_LENGTH) {
        return { ok: false, code: 'tooLarge' };
    }
    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        return { ok: false, code: 'notJson' };
    }
    if (!isPlainSettingsObject(data)) {
        return { ok: false, code: 'notJson' };
    }
    if (data.format !== SETTINGS_EXPORT_FORMAT) {
        return { ok: false, code: 'notSettingsFile' };
    }
    if (!Number.isInteger(data.formatVersion) || data.formatVersion < 1) {
        return { ok: false, code: 'notSettingsFile' };
    }
    if (data.formatVersion > SETTINGS_EXPORT_FORMAT_VERSION) {
        return { ok: false, code: 'newerFormat' };
    }
    if (!isPlainSettingsObject(data.settings)) {
        return { ok: false, code: 'notSettingsFile' };
    }
    if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < SETTINGS_IMPORT_MIN_SCHEMA_VERSION) {
        return { ok: false, code: 'schemaMismatch' };
    }
    if (data.schemaVersion > schemaVersion) {
        return { ok: false, code: 'newerSchema' };
    }

    let apply = {};
    let ignored = 0;
    let ids = Object.keys(data.settings);
    for (let i = 0; i < ids.length; i++) {
        let id = ids[i];
        let value = data.settings[id];
        // 字段 id 只与信息表比对，文件中的键不作为属性名写入任何对象，__proto__ 一类键只会被忽略。
        let info = Object.prototype.hasOwnProperty.call(fieldInfo, id) ? fieldInfo[id] : null;
        if (!info || info.isButton || info.reserved) {
            ignored++;
            continue;
        }
        if (info.type === 'checkbox') {
            if (typeof value !== 'boolean') {
                return { ok: false, code: 'badValue', field: id };
            }
        } else if (info.type === 'select') {
            if (typeof value !== 'string' || info.options.indexOf(value) < 0) {
                return { ok: false, code: 'badValue', field: id };
            }
        } else if (info.type === 'text') {
            if (typeof value === 'number' && isFinite(value)) {
                value = String(value);
            } else if (typeof value !== 'string' || value.length > SETTINGS_IMPORT_MAX_TEXT_LENGTH) {
                return { ok: false, code: 'badValue', field: id };
            }
        } else if (info.type === 'hidden') {
            if (typeof value !== 'string' || value.length > SETTINGS_IMPORT_MAX_TEXT_LENGTH) {
                return { ok: false, code: 'badValue', field: id };
            }
        } else {
            return { ok: false, code: 'badValue', field: id };
        }
        if (id.endsWith('HideByUserList')) {
            const ids = parseUserIds(value);
            if (!ids) return { ok: false, code: 'badValue', field: id };
            value = ids.join('|');
        }
        apply[id] = value;
    }
    return { ok: true, apply: apply, ignored: ignored };
}
function getSettingsFileTimestamp(date) {
    let pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) + '-' +
        pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
}
// 脚本版本仅供诊断，导入时不参与校验。GM_info 不可用时记为 unknown。
function getScriptVersionForExport() {
    try {
        if (typeof GM_info !== 'undefined' && GM_info && GM_info.script && GM_info.script.version) {
            return String(GM_info.script.version);
        }
    } catch (e) { }
    return 'unknown';
}
function exportSettingsToFile() {
    try {
        let now = new Date();
        // 取字段已保存的值，不取面板中尚未保存的控件值。
        let envelope = buildSettingsExport(getSettingsFieldInfo(GMC.fields), function (id) {
            return GMC.get(id);
        }, {
            schemaVersion: SETTINGS_SCHEMA_VERSION,
            scriptVersion: getScriptVersionForExport(),
            exportedAt: now.toISOString(),
        });
        let blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
        let url = URL.createObjectURL(blob);
        let link = document.createElement('a');
        link.href = url;
        link.download = 'pixiv-previewer-plus-settings-' + getSettingsFileTimestamp(now) + '.json';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    } catch (e) {
        iLog.e('Export settings failed: ' + e);
        alert(Texts[g_language].setting_exportFailed);
    }
}
function getSettingsImportErrorText(result) {
    let t = Texts[g_language];
    switch (result.code) {
        case 'tooLarge': return t.setting_importErrTooLarge;
        case 'notJson': return t.setting_importErrNotJson;
        case 'notSettingsFile': return t.setting_importErrNotSettingsFile;
        case 'newerFormat':
        case 'newerSchema': return t.setting_importErrNewer;
        case 'schemaMismatch': return t.setting_importErrSchema;
        case 'badValue': return t.setting_importErrValue.replace('%1', function () { return result.field; });
    }
    return t.setting_importReadFailed;
}
function readSettingsFileText(file) {
    let viaReader = function () {
        return new Promise(function (resolve, reject) {
            let reader = new FileReader();
            reader.onload = function () { resolve(reader.result); };
            reader.onerror = function () { reject(reader.error); };
            reader.readAsText(file);
        });
    };
    if (typeof file.text === 'function') {
        return file.text().catch(viaReader);
    }
    return viaReader();
}
function applySettingsImportFile(file) {
    let t = Texts[g_language];
    if (file.size > SETTINGS_IMPORT_MAX_LENGTH) {
        alert(t.setting_importErrTooLarge);
        return;
    }
    readSettingsFileText(file).then(function (text) {
        let result = validateSettingsImport(text, getSettingsFieldInfo(GMC.fields), SETTINGS_SCHEMA_VERSION);
        if (!result.ok) {
            alert(getSettingsImportErrorText(result));
            return;
        }
        let ids = Object.keys(result.apply);
        let message = t.setting_importConfirm
            .replace('%1', function () { return String(ids.length); })
            .replace('%2', function () { return String(result.ignored); });
        if (!confirm(message)) {
            return;
        }
        // GM_config 的 write 读取全部控件的当前值，面板里文件之外的字段若有未保存的修改会被连带保存。
        // 先把这些字段放回已保存的值，使导入等于已保存的设置加上文件中的项。
        let fieldInfo = getSettingsFieldInfo(GMC.fields);
        Object.keys(fieldInfo).forEach(function (id) {
            if (!fieldInfo[id].isButton && !Object.prototype.hasOwnProperty.call(result.apply, id)) {
                GMC.set(id, GMC.get(id));
            }
        });
        // 保存由 gmcSaved 刷新页面。
        ids.forEach(function (id) {
            GMC.set(id, result.apply[id]);
        });
        GMC.save();
    }, function (e) {
        iLog.e('Read settings file failed: ' + e);
        alert(t.setting_importReadFailed);
    });
}
function importSettingsFromFile() {
    // click() 须在按钮回调的同步调用栈内执行，否则浏览器会拒绝弹出文件选择框。
    let input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.style.display = 'none';
    let cleanup = function () {
        if (input.parentNode) {
            input.parentNode.removeChild(input);
        }
    };
    input.addEventListener('change', function () {
        let file = input.files && input.files[0];
        cleanup();
        if (file) {
            applySettingsImportFile(file);
        }
    });
    input.addEventListener('cancel', cleanup);
    document.body.appendChild(input);
    input.click();
}

/* ---------------------------------------- 预览 ---------------------------------------- */
let autoLoadInterval = null;
function PixivPreview(groupGrid) {
    // 最终需要显示的预览图ID，用于避免鼠标滑过多张图片时，最终显示的图片错误
    let previewTargetIllustId = '';

    function createPlayer(opts) {
        var canvas = document.createElement('canvas');
        var options = {
            canvas: canvas,
            chunkSize: 300000,
            loop: true,
            autoStart: true,
            debug: false,
        }
        if (opts) {
            for (var name in opts) {
                options[name] = opts[name];
            }
        }
        var p = new ZipImagePlayer(options);
        p.canvas = canvas;
        return p;
    }

    // 开启预览功能
    function ActivePreview() {
        const returnMap = groupGrid ? { loadingComplete: true, controlElements: $(groupGrid).find('.pp-control') }
            : Pages[g_pageType].GetProcessedPageElements();
        if (!returnMap.loadingComplete) {
            iLog.e('Page not load, should not call Preview!');
            return;
        }

        function togglePreviewDiv() {
            let div = $('.pp-main');
            if (div.length == 0) {
                return;
            }
            if (div.css('display') == 'none') {
                iLog.d('Show main.');
                AdjustDivPosition();
                div.show();
                if (g_settings.previewFullScreen) {
                    disableScroll();
                }
            } else {
                iLog.d('Hide main.');
                div.hide();
                if (g_settings.previewFullScreen) {
                    enableScroll();
                }
            }
        }
        function showPreviewDiv() {
            let div = $('.pp-main');
            if (div.length == 0) {
                return;
            }
            if (div.css('display') == 'none') {
                iLog.d('Show main.');
                AdjustDivPosition();
                div.show();
                if (g_settings.scrollLockWhenPreview) {
                    disableScroll();
                }
            }
        }

        if (g_settings.previewByKey) {
            $(document).off('keydown.ppPreview').on('keydown.ppPreview', (e) => {
                if (e.keyCode != g_settings.previewKey) {
                    return;
                }
                togglePreviewDiv();
            });
        }

        // 鼠标进入
        $(returnMap.controlElements).mouseenter(function (e) {
            // 按住 Ctrl键 不显示预览图
            if (e.ctrlKey) {
                return;
            }

            let startTime = new Date().getTime();
            let delay = parseInt(g_settings.previewDelay);

            let _this = $(this);
            let illustId = _this.attr('illustId');
            let illustType = _this.attr('illustType');
            let pageCount = _this.attr('pageCount');

            if (illustId == null) {
                iLog.e('Can not found illustId in this element\'s attrbutes.');
                return;
            }
            if (illustType == null) {
                iLog.e('Can not found illustType in this element\'s attrbutes.');
                return;
            }
            if (pageCount == null) {
                iLog.e('Can not found pageCount in this element\'s attrbutes.');
                return;
            }
            previewTargetIllustId = illustId;

            if (illustType == 2 && !g_settings.enableAnimePreview) {
                iLog.d('Anime preview disabled.');
                return;
            }

            // 鼠标位置
            g_mousePos = { x: e.pageX, y: e.pageY };
            // 预览 Div
            let previewDiv = $(document.createElement('div')).addClass('pp-main').attr('illustId', illustId)
                .css({
                    'position': 'absolute', 'z-index': '999999', 'left': g_mousePos.x + 'px', 'top': g_mousePos.y + 'px',
                    'border-style': 'solid', 'border-color': '#6495ed', 'border-width': '2px', 'border-radius': '20px',
                    'width': '48px', 'height': '48px',
                    'background-image': 'url(https://pp-1252089172.cos.ap-chengdu.myqcloud.com/transparent.png)',
                    'display': 'none', 'text-align': 'center'
                });
            // 添加到 body
            $('.pp-main').remove();
            $('body').append(previewDiv);

            if (g_settings.previewFullScreen) {
                previewDiv.css({ 'background': '#ffffff80', 'position': 'fixed' });
                previewDiv.click((e) => {
                    if ($(e.target).hasClass('pp-image')) {
                        return;
                    }
                    togglePreviewDiv();
                });
            }

            if (!g_settings.previewByKey) {
                let waitTime = delay - (new Date().getTime() - startTime);
                if (waitTime > 0) {
                    setTimeout(showPreviewDiv, waitTime);
                } else {
                    showPreviewDiv();
                }
            }

            // 加载中图片
            let loadingImg = $(new Image()).addClass('pp-loading').attr('src', g_loadingImage).css({
                'position': 'absolute', 'border-radius': '20px', 'left': '0px', 'top': '0px'
            });
            previewDiv.append(loadingImg);

            // 要显示的预览图节点
            let loadImg = $(new Image()).addClass('pp-image').css({ 'height': '0px', 'width': '0px', 'display': 'none', 'border-radius': '20px' });
            previewDiv.append(loadImg);

            // 原图（笑脸）图标
            let originIcon = $(new Image()).addClass('pp-original').attr('src', 'https://source.pixiv.net/www/images/pixivcomic-favorite.png')
                .css({ 'position': 'absolute', 'bottom': '5px', 'right': '5px', 'display': 'none' });
            previewDiv.append(originIcon);

            // 点击图标新网页打开原图
            originIcon.click(function () {
                window.open($(previewDiv).children('img')[1].src);
            });

            // 右上角张数标记
            let pageCountHTML = '<div class="pp-pageCount" style="display: flex;-webkit-box-align: center;align-items: center;box-sizing: border-box;margin-left: auto;height: 20px;color: rgb(255, 255, 255);font-size: 10px;line-height: 12px;font-weight: bold;flex: 0 0 auto;padding: 4px 6px;background: rgba(0, 0, 0, 0.32);border-radius: 10px;margin-top:5px;margin-right:5px;">\<svg viewBox="0 0 9 10" width="9" height="10" style="stroke: none;line-height: 0;font-size: 0px;fill: currentcolor;"><path d="M8,3 C8.55228475,3 9,3.44771525 9,4 L9,9 C9,9.55228475 8.55228475,10 8,10 L3,10 C2.44771525,10 2,9.55228475 2,9 L6,9 C7.1045695,9 8,8.1045695 8,7 L8,3 Z M1,1 L6,1 C6.55228475,1 7,1.44771525 7,2 L7,7 C7,7.55228475 6.55228475,8 6,8 L1,8 C0.44771525,8 0,7.55228475 0,7 L0,2 C0,1.44771525 0.44771525,1 1,1 Z"></path></svg><span style="margin-left:2px;" class="pp-page">0/0</span></div>';
            let pageCountDiv = $(pageCountHTML)
                .css({ 'position': 'absolute', 'top': '0px', 'display': 'none', 'right': '0px', 'display': 'none' });
            previewDiv.append(pageCountDiv);

            $('.pp-main').mouseleave(function (e) {
                if (g_settings.previewFullScreen) {
                    return;
                }
                $(this).remove();
            });

            let url = '';
            if (true) {
                if (illustType == 2) {
                    url = g_getUgoiraUrl.replace('#id#', illustId);
                } else {
                    url = g_getArtworkUrl.replace('#id#', illustId);
                }

                // 获取图片链接
                $.ajax(url, {
                    method: 'GET',
                    success: function (json) {
                        iLog.d('Got artwork urls:');
                        iLog.d(json);

                        if (json.error === true) {
                            iLog.e('Server responsed an error: ' + json.message);
                            return;
                        }

                        // 已经不需要显示这个预览图了，直接丢弃
                        if (illustId != previewTargetIllustId) {
                            iLog.d('Drop this preview request.');
                            return;
                        }

                        if (illustType == 2) {
                            let regular = json.body.src;
                            let original = json.body.originalSrc;
                            let mime = json.body.mime_type;
                            let frames = json.body.frames;

                            iLog.d('Process urls complete.');
                            iLog.d(regular);
                            iLog.d(original);

                            ViewUgoira(regular, original, mime, frames, g_settings.original, illustId);
                        } else {
                            let regular = [];
                            let original = [];
                            for (let i = 0; i < json.body.length; i++) {
                                regular.push(json.body[i].urls.regular);
                                original.push(json.body[i].urls.original);
                            }

                            iLog.d('Process urls complete.');
                            iLog.d(regular);
                            iLog.d(original);

                            ViewImages(regular, 0, original, g_settings.original, illustId);
                        }
                    },
                    error: function (data) {
                        iLog.e('Request image urls failed!');
                        if (data) {
                            iLog.d(data);
                        }
                    }
                });
            }
        });

        // 鼠标移出图片
        $(returnMap.controlElements).mouseleave(function (e) {
            if (g_settings.previewByKey) {
                return;
            }

            let _this = $(this);
            let illustId = _this.attr('illustId');
            let illustType = _this.attr('illustType');
            let pageCount = _this.attr('pageCount');

            let moveToElement = $(e.relatedTarget);
            let isMoveToPreviewElement = false;
            // 鼠标移动到预览图上
            while (true) {
                if (moveToElement.hasClass('pp-main') && moveToElement.attr('illustId') == illustId) {
                    isMoveToPreviewElement = true;
                }

                if (moveToElement.parent().length < 1) {
                    break;
                }

                moveToElement = moveToElement.parent();
            }
            if (!isMoveToPreviewElement) {
                // 非预览图上
                $('.pp-main').remove();
                if (g_settings.scrollLockWhenPreview) {
                    enableScroll();
                }
            }
        });

        // 鼠标移动，调整位置
        $(returnMap.controlElements).mousemove(function (e) {
            // Ctrl 和 中键 都可以禁止预览图移动，这样就可以单手操作了
            if (e.ctrlKey || e.buttons & 4) {
                return;
            }
            g_mousePos.x = e.pageX; g_mousePos.y = e.pageY;

            // 启用按键开启关闭预览功能时，不跟随鼠标移动
            if (!(g_settings.previewByKey && $('.pp-main').css('display') != 'none')) {
                AdjustDivPosition();
            }
        });

        // 只有页面不滚动的时候才能支持
        if (g_settings.scrollLockWhenPreview) {
            $(returnMap.controlElements).bind('onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel', function (ev) {
                $('.pp-image').trigger(ev);
            });
        }

        // 这个页面有自动加载
        if (!groupGrid && Pages[g_pageType].HasAutoLoad && autoLoadInterval == null) {
            autoLoadInterval = setInterval(ProcessAutoLoad, 1000);
            iLog.d('Auto load interval set.');
        }

        // 插一段回调函数
        unsafeWindow.PreviewCallback = PreviewCallback;
        iLog.d('Callback function was inserted.');
        iLog.d(unsafeWindow.PreviewCallback);

        iLog.i('Preview enable succeed!');
    }

    // 关闭预览功能，不是给外部用的
    function DeactivePreview() {
        let returnMap = Pages[g_pageType].GetProcessedPageElements();
        if (!returnMap.loadingComplete) {
            iLog.e('Page not load, should not call Preview!');
            return;
        }

        // 只需要取消绑定事件， attrs 以及回调都不需要删除
        $(returnMap.controlElements).unbind('mouseenter').unbind('mouseleave').unbind('mousemove');

        if (autoLoadInterval) {
            clearInterval(autoLoadInterval);
            autoLoadInterval = null;
        }

        iLog.i('Preview disable succeed!');
    }

    // iframe 的回调函数
    function PreviewCallback(canvasWidth, canvasHeight) {
        iLog.d('iframe callback, width: ' + canvasWidth + ', height: ' + canvasHeight);

        let size = AdjustDivPosition();

        $('.pp-loading').hide();
        $('.pp-iframe').css({ 'width': size.width, 'height': size.height }).show();
    }

    // 调整预览 Div 的位置
    function AdjustDivPosition() {
        // 鼠标到预览图的距离
        let fromMouseToDiv = 30;

        let screenWidth = document.documentElement.clientWidth;
        let screenHeight = document.documentElement.clientHeight;
        let left = 0;
        let top = document.body.scrollTop + document.documentElement.scrollTop;

        let width = 0, height = 0;
        let ugoira = $('.pp-main').find('canvas').length > 0;
        if (ugoira) {
            width = $('.pp-image').get(0) == null ? 0 : $('.pp-image').get(0).width;
            height = $('.pp-image').get(0) == null ? 0 : $('.pp-image').get(0).height;
        } else {
            $('.pp-image').css({ 'width': '', 'height': '' });
            width = $('.pp-image').get(0) == null ? 0 : $('.pp-image').get(0).width;
            height = $('.pp-image').get(0) == null ? 0 : $('.pp-image').get(0).height;
        }

        let newWidth = 48, newHeight = 48;
        if (g_settings.previewFullScreen) {
            newWidth = screenWidth;
            newHeight = height / width * newWidth;
            if (newHeight > screenHeight) {
                newHeight = screenHeight;
                newWidth = newHeight / height * width;
            }
            newHeight -= 5;
            newWidth -= 5;
            $('.pp-image').css({ 'height': newHeight + 'px', 'width': newWidth + 'px' });
            $('.pp-main').css({ 'left': '0px', 'top': '0px', 'width': screenWidth - 5, 'height': screenHeight - 5 });

            // 返回新的宽高
            return {
                width: newWidth,
                height: newHeight,
            };
        }

        let isShowOnLeft = g_mousePos.x > screenWidth / 2;
        if (width > 0 && height > 0) {
            newWidth = isShowOnLeft ? g_mousePos.x - fromMouseToDiv : screenWidth - g_mousePos.x - fromMouseToDiv;
            newHeight = height / width * newWidth;
            // 高度不足以完整显示，只能让两侧留空了
            if (newHeight > screenHeight) {
                newHeight = screenHeight;
                newWidth = newHeight / height * width;
            }
            newWidth -= 5;
            newHeight -= 5;

            // 设置新的宽高
            $('.pp-image').css({ 'height': newHeight + 'px', 'width': newWidth + 'px' });

            // 调整下一次 loading 出现的位置
            $('.pp-loading').css({ 'left': newWidth / 2 - 24 + 'px', 'top': newHeight / 2 - 24 + 'px' });
        }

        // 图片宽度大于高度很多时，会显示在页面顶部，鼠标碰不到，把它移动到下面
        if (top + newHeight <= g_mousePos.y) {
            top = (g_mousePos.y - newHeight - fromMouseToDiv);
        }
        // 调整DIV的位置
        left = isShowOnLeft ? g_mousePos.x - newWidth - fromMouseToDiv : g_mousePos.x + fromMouseToDiv;

        $('.pp-main').css({ 'left': left + 'px', 'top': top + 'px', 'width': newWidth, 'height': newHeight });

        // 返回新的宽高
        return {
            width: newWidth,
            height: newHeight,
        };
    }

    // 请求显示的预览图ID
    let displayTargetIllustId = '';
    // 显示预览图
    function ViewImages(regular, index, original, isShowOriginal, illustId) {
        displayTargetIllustId = illustId;
        if (!regular || regular.length === 0) {
            iLog.e('Regular url array is null, can not view images!');
            return;
        }
        if (index == null || index < 0 || index >= regular.length) {
            iLog.e('Index(' + index + ') out of range, can not view images!');
            return;
        }
        if (original == null || original.length === 0) {
            iLog.w('Original array is null, replace it with regular array.');
            original = regular;
        }
        if (original.length < regular) {
            iLog.w('Original array\'s length is less than regular array, replace it with regular array.');
            original = regular;
        }
        if (isShowOriginal == null) {
            isShowOriginal = false;
        }

        if (original.length > 1) {
            $('.pp-page').text((index + 1) + '/' + regular.length);
            $('.pp-pageCount').show();
        }
        if (isShowOriginal) {
            $('.pp-image').addClass('original');
        } else {
            $('.pp-image').removeClass('original');
        }
        g_settings.original = isShowOriginal;

        // 隐藏页数和原图标签
        $('.pp-original, .pp-pageCount').hide();

        // 第一次需要绑定事件
        if ($('.pp-image').attr('index') == null || $('.pp-image').attr('pageCount') != regular.length) {
            $('.pp-image').attr('pageCount', regular.length);

            // 绑定点击事件，Ctrl+左键 单击切换原图
            $('.pp-image').on('click', function (ev) {
                let _this = $(this);
                let isOriginal = _this.hasClass('original');
                let index = _this.attr('index');
                if (index == null) {
                    index = 0;
                } else {
                    index = parseInt(index);
                }

                if (ev.ctrlKey) {
                    // 按住 Ctrl 来回切换原图
                    isOriginal = !isOriginal;
                    ViewImages(regular, index, original, isOriginal, illustId);
                }
                else if (ev.shiftKey) {
                    // 按住 Shift 点击图片新标签页打开原图
                    window.open(original[index]);
                } else {
                    if (regular.length == 1) {
                        return;
                    }
                    // 如果是多图，点击切换下一张
                    if (++index >= regular.length) {
                        index = 0;
                    }
                    ViewImages(regular, index, original, isOriginal, illustId);
                    // 预加载
                    for (let i = index + 1; i < regular.length && i <= index + 3; i++) {
                        let image = new Image();
                        image.src = isOriginal ? original[i] : regular[i];;
                    }
                }
            });

            // mousewheel event，和上面一樣
            $('.pp-image').bind('onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel', function (ev) {
                let _this = $(this);
                let isOriginal = _this.hasClass('original');
                let index = _this.attr('index');
                if (index == null) {
                    index = 0;
                } else {
                    index = parseInt(index);
                }

                if (regular.length == 1) {
                    return false;
                }
                // 如果是多图，点击切换下一张
                if (ev.originalEvent.wheelDelta < 0) {
                    if (++index >= regular.length) {
                        index = 0;
                    }
                } else {
                    if (--index < 0) {
                        index = regular.length - 1;
                    }
                }
                ViewImages(regular, index, original, isOriginal, illustId);
                // 预加载
                for (let i = index + 1; i < regular.length && i <= index + 3; i++) {
                    let image = new Image();
                    image.src = isOriginal ? original[i] : regular[i];;
                }
                return false;
            });
            if (g_settings.previewFullScreen) {
                $('.pp-main').bind('onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel', function (ev) {
                    $('.pp-image').trigger(ev);
                });
            }

            //  scrollLock
            if (!g_settings.scrollLockWhenPreview) {
                $('.pp-image').mouseenter(disableScroll);
            }
            $(".pp-image").mouseleave(function () {
                enableScroll();
            });

            // 图片预加载完成
            $('.pp-image').on('load', function () {
                // 显示图片前也判断一下是不是目标图片
                if (displayTargetIllustId != previewTargetIllustId) {
                    iLog.i('(2)Drop this preview request.');
                    return;
                }

                // 调整图片位置和大小
                let _this = $(this);
                let size = AdjustDivPosition();
                let isShowOriginal = _this.hasClass('original');

                $('.pp-loading').css('display', 'none');
                // 显示图像、页数、原图标签
                $('.pp-image').css('display', '');
                if (regular.length > 1) {
                    $('.pp-pageCount').show();
                }
                if (isShowOriginal) {
                    $('.pp-original').show();
                }

                // 预加载
                for (let i = index + 1; i < regular.length && i <= index + 3; i++) {
                    let image = new Image();
                    image.src = isShowOriginal ? original[i] : regular[i];;
                }
            }).on('error', function () {
                iLog.e('Load image failed!');
            });
        }

        $('.pp-image').attr('src', isShowOriginal ? original[index] : regular[index]).attr('index', index);
    }
    // 显示动图
    var g_ugoriaPlayer;
    function ViewUgoira(regular, original, mime, frames, isShowOriginal, illustId) {
        displayTargetIllustId = illustId;
        if (isShowOriginal == null) {
            isShowOriginal = false;
        }

        g_settings.original = isShowOriginal;

        if (!g_settings.previewFullScreen) {
            $(".pp-image").mouseenter(function () {
                disableScroll()
            }).mouseleave(function () {
                enableScroll()
            });
        }

        if (g_ugoriaPlayer) {
            g_ugoriaPlayer.stop();
        }
        g_ugoriaPlayer = createPlayer({
            source: regular,
            metadata: {
                mime_type: mime,
                frames: frames,
            },
        });
        // scrollLock
        $(g_ugoriaPlayer.canvas).mouseenter(function () {
            disableScroll();
        }).mouseleave(function () {
            enableScroll();
        });
        $(g_ugoriaPlayer).on("frameLoaded", function (ev, frame) {
            if (displayTargetIllustId != previewTargetIllustId) {
                return;
            }
            if (frame != 0) {
                return;
            }
            let img = $('.pp-image');
            img.after(g_ugoriaPlayer.canvas);
            img.remove();
            let canvas = $(g_ugoriaPlayer.canvas);
            canvas.addClass('pp-image');
            $('.pp-loading').css('display', 'none');
            let w = ev.currentTarget._frameImages[0].width;
            let h = ev.currentTarget._frameImages[0].height;
            canvas.attr({ 'width': w, 'height': h }).css({ 'border-radius': '20px' });
            canvas.attr({ 'originWidth': w, 'originHeight': h });
            AdjustDivPosition();
        });
    }

    // 处理自动加载
    function ProcessAutoLoad() {
        if (Pages[g_pageType].GetProcessedPageElements() == null) {
            iLog.e('Call ProcessPageElements first!');
            return;
        }

        let oldReturnMap = Pages[g_pageType].GetProcessedPageElements();
        let newReturnMap = Pages[g_pageType].ProcessPageElements();

        if (newReturnMap.loadingComplete) {
            if (oldReturnMap.controlElements.length != newReturnMap.controlElements.length || newReturnMap.forceUpdate) {
                iLog.i('Page loaded ' + (newReturnMap.controlElements.length - oldReturnMap.controlElements.length) + ' new work(s).');

                SetTargetBlank(newReturnMap);
                DeactivePreview();
                ActivePreview();

                return;
            } else if (oldReturnMap.controlElements.length > newReturnMap.controlElements.length) {
                iLog.w('works become less?');

                Pages[g_pageType].private.returnMap = oldReturnMap;

                return;
            }
        }

        iLog.d('Page not change.');
    }

    // 开启预览
    ActivePreview();
}
/* ---------------------------------------- 排序 ---------------------------------------- */
// 搜索首屏可能只有部分卡片载入缩略图。只在当前网格的直接子项里选完整模板。
function readyArtworkCard(grid) {
    if (!grid?.isConnected) return null;
    for (const card of grid.children) {
        if (isUsableCardTemplate(card)) return card;
    }
    return null;
}

// 同时去掉目标地址和可见箭头。键盘和工具栏也必须遵守末页状态。
function setPageLink(button, href, disabled) {
    if (disabled) {
        button.removeAttr('href').attr('aria-disabled', 'true').attr('hidden', 'hidden').hide();
    } else {
        button.removeAttr('hidden').attr('aria-disabled', 'false').attr('href', href).show();
    }
}

function PixivSK(callback, templateChecked, onDeferred) {
    if ($('#pp-loading').length) return;
    const sortUrl = location.href;
    $('#pp-sort-failure').remove();
    // 不合理的设定
    if (g_settings.pageCount < 1 || g_settings.favFilter < 0) {
        g_settings.pageCount = 3;
        g_settings.favFilter = 0;
    }
    // 当前加载的页面 URL
    let currentUrl = 'https://www.pixiv.net/ajax/search/';
    let currentSearchWord = '';
    let currentApiType = 'artworks';
    let useLegacyArtworkUrlRule = false;
    // 当前加载的是第几张页面
    let currentPage = 0;
    // 获取到的作品
    let works = [];
    // 作品数量
    let worksCount = 0;
    let reachedEnd = false;
    let pageRange = null;

    // 排序数据来源由页面类型决定：搜索页沿用上游逻辑，用户页与收藏页走 collectUserListWorks。
    let sortSource = getIllustSortSource(location.href);
    if (sortSource == null) {
        iLog.w('Sorting is not supported on this page.');
        if (callback) {
            callback();
        }
        return;
    }
    // 用户页与收藏页每页固定 48 件，2026-09-30 实测 artworks 子标签与收藏页的网格均为 48 个 li。
    const USER_LIST_PAGE_SIZE = worksPerPage('illust', 'Member');
    let isOwnBookmarkPage = false;
    if (sortSource.kind === 'bookmark') {
        try {
            isOwnBookmarkPage = String(dataLayer[0].user_id) === sortSource.userId;
        } catch (e) {
            iLog.w('Cannot determine login user id, treating bookmark page as not own.');
        }
    }
    // 模板仅属于本次排序，切换排序指标时复用。
    let imageElementTemplate = null;

    // 获取第 currentPage 页的作品
    // 这个方法还是用带 cookie 的请求，防止未登录拉不到数据
    function getArtworkAjaxUrl(word, page, apiType, useLegacyUrlRule) {
        let pageParams = new URLSearchParams(location.search);
        let apiParams = new URLSearchParams();
        let sMode = pageParams.get('s_mode') || 's_tag_full';
        let sModeMap = {
            'tag_full': 's_tag_full',
            's_tag_full': 's_tag_full',
            'tag_tc': 's_tag_tc',
            's_tag_tc': 's_tag_tc',
            'tag': 's_tag',
            's_tag': 's_tag',
            'tag_only': 's_tag_only',
            's_tag_only': 's_tag_only',
            'content': 's_tc',
            's_tc': 's_tc'
        };
        sMode = sModeMap[sMode] || 's_tag_full';

        apiParams.set('order', pageParams.get('order') || 'date_d');
        apiParams.set('mode', pageParams.get('mode') || 'all');
        apiParams.set('p', page);
        apiParams.set('ai_type', pageParams.get('ai_type') || '0');
        apiParams.set('csw', pageParams.get('csw') || '0');
        apiParams.set('s_mode', sMode);
        let pageLang = pageParams.get('lang');
        if (!pageLang) {
            pageLang = $('html').attr('lang');
            if (pageLang && pageLang.indexOf('-') != -1) {
                pageLang = pageLang.split('-')[0];
            }
        }
        apiParams.set('lang', pageLang || 'zh');

        if (apiType == 'illustrations') {
            const pageType = /\/ugoira\/?$/.test(location.pathname) ? 'ugoira' : pageParams.get('type');
            let illustrationTypeMap = {
                'illust_ugoira': 'illust_and_ugoira',
                'illustrations': 'illust_and_ugoira',
                'illust': 'illust',
                'ugoira': 'ugoira'
            };
            if (pageType && illustrationTypeMap[pageType]) {
                apiParams.set('type', illustrationTypeMap[pageType]);
            }
        }

        ['scd', 'ecd', 'blt', 'bgt', 'wlt', 'wgt', 'hlt', 'hgt', 'tool', 'work_lang']
            .forEach(function (param) {
                let value = pageParams.get(param);
                if (value != null && value !== '') {
                    apiParams.set(param, value);
                }
            });
        if (pageParams.has('ratio')) {
            apiParams.set('ratio', pageParams.get('ratio') || '');
        }

        let passthroughIgnore = ['q', 'type', 'word', 'p', 'order', 'mode', 'ai_type', 'csw', 's_mode', 'lang', 'scd', 'ecd', 'blt', 'bgt', 'wlt', 'wgt', 'hlt', 'hgt', 'ratio', 'tool', 'work_lang'];
        pageParams.forEach(function (value, param) {
            if (passthroughIgnore.includes(param)) {
                return;
            }
            apiParams.set(param, value);
        });

        return location.origin + '/ajax/search/' + apiType + '/' + encodeURIComponent(word) + '?word=' + encodeURIComponent(word) + '&' + apiParams.toString();
    }

    async function getWorks() {
        const seen = new Set();
        for (let i = 0; i < g_settings.pageCount; i++) {
            if (location.href !== sortUrl) throw new Error('Page changed');
            $('#pp-progress').text(Texts[g_language].sort_getWorks.replace('%1', i + 1).replace('%2', g_settings.pageCount));
            const url = getArtworkAjaxUrl(currentSearchWord, currentPage + i, currentApiType, useLegacyArtworkUrlRule);
            const { body } = await fetchPixivListJson(url);
            const list = body.illustManga || body.manga || body.illust;
            const rows = list?.data;
            if (!Array.isArray(rows)) throw new Error('Invalid artwork list on page ' + (currentPage + i));
            if (i === 0) pageRange = searchPageRange('illust', currentPage, list);
            if (!rows.length) {
                reachedEnd = true;
                break;
            }
            for (const work of rows) {
                if (!work?.id || work.isMasked || seen.has(String(work.id))) continue;
                seen.add(String(work.id));
                works.push(work);
            }
            if (pageRange && currentPage + i >= pageRange.lastPage) {
                reachedEnd = true;
                break;
            }
        }
        worksCount = works.length;
        if (!worksCount) throw new Error('No works collected');
        GetBookmarkCountUsingFetch(0);
    }

    async function getFollowingOfType(userId, type, task) {
        const ids = [];
        const limit = 100;
        for (let offset = 0; ; offset += limit) {
            if (location.href !== sortUrl) throw new Error('Page changed');
            if (task) await task.checkpoint('list');
            const json = await fetchPixivListJson('/ajax/user/' + userId + '/following?offset=' + offset +
                '&limit=' + limit + '&rest=' + type, task?.background);
            const users = json.body.users;
            if (!Array.isArray(users)) throw new Error('Invalid following list');
            ids.push(...users.map(user => user.userId));
            if (users.length < limit || offset + limit >= json.body.total) return ids;
        }
    }

    async function getFollowingOfCurrentUser(task) {
        const userId = dataLayer[0].user_id;
        const key = 'followingOfUid-' + userId;
        const saved = GetLocalStorage(key);
        if (saved && saved !== 'null') return JSON.parse(saved);
        $('#pp-progress').text(Texts[g_language].sort_getPublicFollowing);
        const visible = await getFollowingOfType(userId, 'show', task);
        $('#pp-progress').text(Texts[g_language].sort_getPrivateFollowing);
        const following = visible.concat(await getFollowingOfType(userId, 'hide', task));
        if (task) await task.checkpoint();
        SetLocalStorage(key, following);
        return following;
    }

    let sortedStats;
    let artworkOrder;
    async function filterAndSort(sortType) {
        if (!artworkOrder) artworkOrder = artworkSorter(works, g_settings, isOwnBookmarkPage, getFollowingOfCurrentUser);
        const result = await artworkOrder(sortType);
        works = result.rows;
        sortedStats = result.stats;
        sortedStats.pageRange = pageRange;
    }

    if (sortSource.kind !== 'search') {
        let pageMatch = location.href.match(/[?&]p=(\d+)/);
        currentPage = pageMatch ? parseInt(pageMatch[1]) : 1;
        iLog.i('Current page: ' + currentPage + ', sort source: ' + JSON.stringify(sortSource));
    } else if (currentPage === 0) {
        let url = location.href;

        if (url.indexOf('&p=') == -1 && url.indexOf('?p=') == -1) {
            iLog.w('Can not found page in url.');
            if (url.indexOf('?') == -1) {
                url += '?p=1';
                iLog.d('Add "?p=1": ' + url);
            } else {
                url += '&p=1';
                iLog.d('Add "&p=1": ' + url);
            }
        }
        let searchWord = '';
        let apiType;
        const tagsMatch = location.pathname.match(/\/tags\/([^/]+)\/(artworks|illustrations|manga|ugoira)/);
        if (tagsMatch) {
            searchWord = decodeURIComponent(tagsMatch[1]);
            apiType = artworkSearchTypes[tagsMatch[2]];
        } else {
            let urlParams = new URLSearchParams(location.search);
            searchWord = urlParams.get('q') || '';
            apiType = artworkSearchTypes[urlParams.get('type')] || 'artworks';
        }
        if (!searchWord) {
            iLog.e('Can not found search key word!');
            if (callback) callback();
            return;
        }
        iLog.i('Search key word: ' + searchWord);

        // page
        currentPage = Math.max(1, parseInt(new URL(url).searchParams.get('p'), 10) || 1);
        iLog.i('Current page: ' + currentPage);

        currentSearchWord = searchWord;
        currentApiType = apiType;
        useLegacyArtworkUrlRule = false;
        currentUrl = getArtworkAjaxUrl(currentSearchWord, currentPage, currentApiType, useLegacyArtworkUrlRule);
        iLog.i('Current url: ' + currentUrl);
    } else {
        iLog.e('???');
    }

    // 所有插画漫画页都在隐藏列表之前确认卡片模板。模板取不到时若照常进入取数，
    // 数百次请求之后才会在重建阶段失败，而列表在此期间一直处于隐藏状态。
    // 模板须等待：2026-09-30 实测收藏页载入后约 1 秒内，网格中已有 18 张缩略图，但尚无一张
    // 被 processElementListCommon 处理，下一秒才全部处理完。只检查一次会在这个间隙里误判为
    // 无模板而跳过排序，因此以 500 毫秒为间隔重新处理并检查，最多等待 10 秒。
    if (!templateChecked) {
        // 标签页不可见时先不计时。后台标签页与被最小化或遮挡的窗口中，pixiv 不会懒加载缩略图，
        // 模板永远无法就绪，计时器还会被浏览器节流。若照常计时，用中键在后台打开的收藏页会在
        // 超时后跳过排序，用户切换过去时看到的仍是未排序的列表。改为等到可见后再开始。
        if (document.visibilityState === 'hidden') {
            iLog.i('Tab is hidden, sorting will start when it becomes visible.');
            let onVisible = function () {
                if (document.visibilityState !== 'hidden') {
                    document.removeEventListener('visibilitychange', onVisible);
                    if (location.href === sortUrl) PixivSK(callback, false, onDeferred);
                }
            };
            document.addEventListener('visibilitychange', onVisible);
            return;
        }
        // 模板取不到且网格位于视口之外时，等网格进入视口后再开始。2026-09-30 实测用户主页的作品网格
        // 位于精选作品之下，载入 5 秒后 24 张卡片仍只有占位的 figure 而无 img，卡片结构与 artworks
        // 子标签相同，只是首屏之外不会懒加载。若照常计时，打开主页 10 秒后排序就被跳过。
        // 等待期间经 onDeferred 先启用预览，避免用户不往下滚动时整页都没有预览。
        let waited = 0;
        let waitTemplate;
        function checkTemplate(fromTimer) {
            if (location.href !== sortUrl || $('#pp-loading').length || $('#pp-cancel-sort').length) {
                clearInterval(waitTemplate);
                return;
            }
            if (document.visibilityState === 'hidden') return;
            Pages[g_pageType].ProcessPageElements();
            const grid = Pages[g_pageType].GetImageListContainer();
            // 立即检查不消耗等待预算，只有轮询回调代表已等待的 500 毫秒。
            waited += fromTimer ? 500 : 0;
            if (readyArtworkCard(grid)) {
                clearInterval(waitTemplate);
                iLog.i('Card template ready after ' + waited + 'ms.');
                PixivSK(callback, true, onDeferred);
                return;
            }
            // 网格也可能晚于首轮检查才出现。视口外不消耗模板等待时间。
            if (grid?.isConnected) {
                const rect = grid.getBoundingClientRect();
                if (rect.top > window.innerHeight || rect.bottom < 0) {
                    clearInterval(waitTemplate);
                    if (onDeferred) onDeferred();
                    const observer = new IntersectionObserver(entries => {
                        if (!entries.some(entry => entry.isIntersecting)) return;
                        observer.disconnect();
                        if (location.href === sortUrl && !$('#pp-cancel-sort').length) {
                            PixivSK(callback, false, null);
                        }
                    });
                    observer.observe(grid);
                    return;
                }
            }
            if (waited >= 10000) {
                clearInterval(waitTemplate);
                showSortFailure(grid, 'No usable card template after 10s', () => PixivSK(callback, false, onDeferred));
                if (callback) {
                    callback();
                }
            }
        }
        // 先建好计时器，立即调用时若已就绪可正确清除它。
        waitTemplate = setInterval(function () {
            checkTemplate(true);
        }, 500);
        checkTemplate(false);
        return;
    }
    let imageContainer = Pages[g_pageType].GetImageListContainer();
    const sourceCard = readyArtworkCard(imageContainer);
    if (!sourceCard) {
        showSortFailure(imageContainer, 'Works grid changed before sorting', () => PixivSK(callback, false, onDeferred));
        if (callback) {
            callback();
        }
        return;
    }
    // 隐藏列表后站点可能回收懒加载图片。预先复制，避免用到已退回占位状态的节点。
    const firstImageElement = sourceCard.cloneNode(true);
    setFavHidden(firstImageElement, false);
    $(firstImageElement).find('.pp-bc-badge').remove();
    $(firstImageElement).find('[data-mouseover]').removeAttr('data-mouseover');
    // 列表即将被隐藏，此后站内跳转须整页刷新。排序曾被推迟时 onDeferred 已把该标志置回 true。
    g_sortComplete = false;
    $(imageContainer).hide().before('<div id="pp-loading" style="width:100%;text-align:center;"><img src="' + g_loadingImage + '" /><p id="pp-progress" style="text-align: center;font-size: large;font-weight: bold;padding-top: 10px;color: var(--charcoal-text1);">0%</p></div>');
    SortControls.attachStop('illust');

    // 放弃排序并恢复页面。用于列表已被隐藏之后才发生的失败，保证列表不会一直处于隐藏状态，
    // 也保证预览照常启用。
    let abortSort = function (reason) {
        if (location.href === sortUrl) {
            showSortFailure(imageContainer, reason, () => PixivSK(callback, false, onDeferred));
        }
        $('#pp-loading').remove();
        $(imageContainer).show();
        if (callback) {
            callback();
        }
    };

    // 分页只在排序成功后修改，失败时仍可用原站分页。
    function updateArtworkPager() {
        let pageSelectorDiv = Pages[g_pageType].GetPageSelector();
        if (pageSelectorDiv == null || $(pageSelectorDiv).length === 0) {
            iLog.w('Cannot find page selector, skipping pagination controls modification.');
        } else if ($(pageSelectorDiv).find('a').length > 2) {
            let pageButton = $(pageSelectorDiv).find('a').get(1);
            let newPageButtons = [];
            let pageButtonString = 'Previewer';
            for (let i = 0; i < 9; i++) {
                let newPageButton = pageButton.cloneNode(true);
                $(newPageButton).find('span').text(pageButtonString[i]);
                newPageButtons.push(newPageButton);
            }

            $(pageSelectorDiv).find('button').remove();
            $(pageSelectorDiv).find('a').slice(1, -1).remove();

            for (let i = 0; i < 9; i++) {
                $(pageSelectorDiv).find('a:last').before(newPageButtons[i]);
            }

            $(pageSelectorDiv).find('a').attr('href', 'javascript:;');

            let pageUrl = location.href;
            if (pageUrl.indexOf('&p=') == -1 && pageUrl.indexOf('?p=') == -1) {
                if (pageUrl.indexOf('?') == -1) {
                    pageUrl += '?p=1';
                } else {
                    pageUrl += '&p=1';
                }
            }
            let prevPageUrl = pageUrl.replace(/p=\d+/, 'p=' + (currentPage - g_settings.pageCount > 1 ? currentPage - g_settings.pageCount : 1));
            let nextPageUrl = pageUrl.replace(/p=\d+/, 'p=' + (currentPage + g_settings.pageCount));
            iLog.i('Previous page url: ' + prevPageUrl);
            iLog.i('Next page url: ' + nextPageUrl);
            // 重新插入一遍清除事件绑定
            let prevButton = $(pageSelectorDiv).find('a:first');
            prevButton.before(prevButton.clone());
            prevButton.remove();
            let nextButton = $(pageSelectorDiv).find('a:last');
            nextButton.before(nextButton.clone());
            nextButton.remove();
            setPageLink($(pageSelectorDiv).find('a:first').addClass('pp-prevPage'), prevPageUrl, currentPage === 1);
            setPageLink($(pageSelectorDiv).find('a:last').addClass('pp-nextPage'), nextPageUrl, reachedEnd);
        }
    }

    // 推迟到函数体内的 let 声明全部初始化之后。
    Promise.resolve().then(() => {
        if (g_settings.bookmarkGroups) return groupArtworks();
        return sortSource.kind === 'search' ? getWorks() : collectUserListWorks();
    })
        .catch(abortSort);

    let fetchListJson = fetchPixivListJson;

    // 用户页与收藏页的作品收集。产出与搜索页相同的 ArtworkCommonData 数组，
    // 之后进入同一个收藏数补齐与筛选排序流程。
    let collectUserListWorks = async function () {
        let lang = ($('html').attr('lang') || 'zh').split('-')[0];
        let collected = [];
        try {
            if (sortSource.kind === 'user') {
                // profile/all 一次返回该用户全部作品 id，值为 null，不分页。
                let all = await fetchListJson('/ajax/user/' + sortSource.userId + '/profile/all?lang=' + lang);
                let ids = [];
                sortSource.categories.forEach(function (c) {
                    if (all.body[c]) {
                        ids = ids.concat(Object.keys(all.body[c]));
                    }
                });
                // 与 pixiv 默认顺序一致，从新到旧。
                ids.sort(function (a, b) { return Number(b) - Number(a); });
                pageRange = listPageRange(currentPage, ids.length, USER_LIST_PAGE_SIZE);
                let start = (currentPage - 1) * USER_LIST_PAGE_SIZE;
                let pageIds = ids.slice(start, start + g_settings.pageCount * USER_LIST_PAGE_SIZE);
                reachedEnd = start + pageIds.length >= ids.length;
                iLog.i('User has ' + ids.length + ' works in ' + sortSource.categories.join('+') + ', collecting ' + pageIds.length + '.');
                // profile/illusts 按 id 批量取回 ArtworkCommonData，2026-09-30 实测其 body.works 为以 id 为键的对象，
                // 字段与收藏页、搜索页的列表项一致，因此可直接复用下游的重建逻辑。
                for (let i = 0; i < pageIds.length; i += USER_LIST_PAGE_SIZE) {
                    if (location.href !== sortUrl) throw new Error('Page changed');
                    $('#pp-progress').text(Texts[g_language].sort_getWorks.replace('%1', i / USER_LIST_PAGE_SIZE + 1).replace('%2', Math.ceil(pageIds.length / USER_LIST_PAGE_SIZE)));
                    let batch = pageIds.slice(i, i + USER_LIST_PAGE_SIZE);
                    let query = batch.map(function (id) { return 'ids%5B%5D=' + id; }).join('&');
                    let json = await fetchListJson('/ajax/user/' + sortSource.userId + '/profile/illusts?' + query + '&work_category=illustManga&is_first_page=0&lang=' + lang);
                    if (!json.body.works) throw new Error('Invalid artwork profile list');
                    let got = Object.values(json.body.works);
                    if (got.length !== batch.length) {
                        iLog.w('Requested ' + batch.length + ' works but got ' + got.length + '.');
                    }
                    collected = collected.concat(got);
                }
            } else {
                // 收藏页与用户页标签筛选均按 offset 分页，body.total 为该范围内的作品总数，
                // 用于到达末页时提前结束。
                let listUrl = function (offset) {
                    if (sortSource.kind === 'userTag') {
                        return '/ajax/user/' + sortSource.userId + '/' + sortSource.endpoint + '/tag?tag=' + encodeURIComponent(sortSource.tag) +
                            '&offset=' + offset + '&limit=' + USER_LIST_PAGE_SIZE + '&sensitiveFilterMode=userSetting&lang=' + lang;
                    }
                    return '/ajax/user/' + sortSource.userId + '/illusts/bookmarks?tag=' + encodeURIComponent(sortSource.tag) +
                        '&offset=' + offset + '&limit=' + USER_LIST_PAGE_SIZE + '&rest=' + sortSource.rest +
                        '&order=' + encodeURIComponent(sortSource.order) + '&mode=' + encodeURIComponent(sortSource.mode) + '&lang=' + lang;
                };
                for (let k = 0; k < g_settings.pageCount; k++) {
                    if (location.href !== sortUrl) throw new Error('Page changed');
                    $('#pp-progress').text(Texts[g_language].sort_getWorks.replace('%1', k + 1).replace('%2', g_settings.pageCount));
                    let offset = (currentPage - 1 + k) * USER_LIST_PAGE_SIZE;
                    let json = await fetchListJson(listUrl(offset));
                    if (!Array.isArray(json.body.works)) throw new Error('Invalid artwork list');
                    if (k === 0) pageRange = listPageRange(currentPage, json.body.total, USER_LIST_PAGE_SIZE);
                    collected.push(...json.body.works);
                    if (!json.body.works.length || offset + USER_LIST_PAGE_SIZE >= json.body.total) {
                        reachedEnd = true;
                        break;
                    }
                }
            }
        } catch (err) {
            abortSort('failed to collect works: ' + err);
            return;
        }

        // isMasked 为 true 的条目是已删除或不公开的作品，没有可用的缩略图与标题，剔除。
        // 同时按 id 去重，分页边界上 pixiv 偶尔返回重复条目。
        let seen = new Set();
        let maskedCount = 0;
        works = collected.filter(function (w) {
            if (!w || !w.id) {
                return false;
            }
            if (w.isMasked) {
                maskedCount++;
                return false;
            }
            if (seen.has(String(w.id))) {
                return false;
            }
            seen.add(String(w.id));
            return true;
        });
        worksCount = works.length;
        iLog.i('Collected ' + works.length + ' works, ' + maskedCount + ' masked works removed.');
        if (works.length === 0) {
            abortSort('no works collected');
            return;
        }
        GetBookmarkCountUsingFetch(0);
    };

    let completeCount = 0;
    let failCount = 0;
    let detailSuccesses = 0;

    // pixiv 对 /ajax/illust/{id} 有服务端速率限制。上游以 g_maxXhr 默认 64 的并发直接发起请求，
    // 既不判定状态码也不重试：429 的响应体是 HTML 错误页，对其调用 .json() 会抛 SyntaxError，
    // 随后 bookmarkCount 被置 0，该作品在收藏数筛选中被当作冷门作品剔除。
    // 其结果是高收藏作品因一次瞬时限流而消失，且计入「hide by bookmark count」，用户无从分辨。
    // 此处补上状态码判定、退避重试与并发自适应下调，并在彻底失败时标记为未知而非置 0。
    // 2026-09-30 实测：搜索页一轮排序中出现 149 次 429，其中 45 件作品在 4 次尝试内未取到。
    // 持续限流下 4 次不够，提升为 6 次，退避序列约为 0.8、1.6、3.2、6.4、12.8 秒。
    const FETCH_MAX_ATTEMPTS = 6;
    const FETCH_BASE_DELAY = 800;
    const FETCH_MIN_CONCURRENCY = 4;
    let effectiveMaxXhr = Number.isSafeInteger(g_maxXhr) && g_maxXhr > 0 ? Math.min(64, g_maxXhr) : 64;
    let stopDetails = false;
    let rateLimitHits = 0;
    let networkErrors = 0;

    let fetchIllustDetail = async function (illustId, background = false) {
        const url = 'https://www.pixiv.net/ajax/illust/' + illustId;
        const isCurrent = () => !stopDetails && location.href === sortUrl;
        for (let attempt = 1; attempt <= FETCH_MAX_ATTEMPTS; attempt++) {
            const fallback = FETCH_BASE_DELAY * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 300);
            try {
                return await detailCooldown.request(url, fallback, background, isCurrent);
            } catch (err) {
                if (!isCurrent()) throw err;
                if (err.cooldownMs) {
                    if (!background && err.cooldownMs > SORT_COOLDOWN_WAIT_CAP_MS) stopDetails = true;
                    throw err;
                }
                if (err.status === 429) {
                    ++rateLimitHits;
                    if (effectiveMaxXhr > FETCH_MIN_CONCURRENCY) {
                        effectiveMaxXhr = Math.max(FETCH_MIN_CONCURRENCY, Math.floor(effectiveMaxXhr / 2));
                        iLog.w('Rate limited by pixiv, reducing concurrency to ' + effectiveMaxXhr + '.');
                    }
                } else if (err.status && err.status < 500) {
                    throw err;
                } else if (!err.status) {
                    ++networkErrors;
                }
                if (background || attempt === FETCH_MAX_ATTEMPTS || err.name === 'AbortError') throw err;
                if (err.status !== 429) {
                    const delay = sortRetryDelay(err.retryAfter, fallback);
                    if (delay > SORT_COOLDOWN_WAIT_CAP_MS) {
                        stopDetails = true;
                        throw err;
                    }
                    detailCooldown.backoff(delay);
                }
            }
        }
    }

    let GetBookmarkCountUsingFetch = function (index) {
        if (location.href !== sortUrl) return;
        if (stopDetails) {
            abortSort('Detail requests throttled or unavailable');
            return;
        }
        if (index >= works.length) {
            clearAndUpdateWorks();
            return;
        }
        let batchCount = works.length - index;
        if (batchCount > effectiveMaxXhr) batchCount = effectiveMaxXhr;
        const nextBatchIndex = index + batchCount;
        let completed = 0;
        let unavailable = 0;
        for (let i = 0; i < batchCount; i++) {
            let j = index + i;
            let illustId = works[j].id;
            fetchIllustDetail(illustId)
                .then(json => {
                    if (json && !json.error && Number.isFinite(json.body?.bookmarkCount)) {
                        detailSuccesses++;
                        works[j].bookmarkCount = json.body.bookmarkCount;
                        works[j].likeCount = json.body.likeCount;
                        works[j].viewCount = json.body.viewCount;
                        iLog.d('IllustId: ' + works[j].id + ', bookmarkCount: ' + works[j].bookmarkCount);
                    } else {
                        iLog.w('Illust ' + illustId + ' returned an error: ' + (json && json.message));
                        works[j].bookmarkCountUnavailable = true;
                    }
                })
                .catch(err => {
                    iLog.e('Fetch failed for illustId ' + illustId + ': ' + err);
                    works[j].bookmarkCountUnavailable = true;
                    if (!err.status || err.status === 429 || err.status >= 500) unavailable++;
                    ++failCount;
                })
                .finally(() => {
                    let text = Texts[g_language].sort_getBookmarkCount.replace('%1', ++completeCount).replace('%2', works.length);
                    if (failCount > 0) {
                        text += ' (' + failCount + ' failed)';
                    }
                    $('#pp-loading').find('#pp-progress').text(text);
                    if (++completed === batchCount) {
                        // 整批持续限流或离线时停止，避免后续数千件作品逐批耗尽重试。
                        if (unavailable === batchCount && (detailSuccesses === 0 ||
                            (batchCount >= Math.min(4, effectiveMaxXhr) && nextBatchIndex < works.length))) {
                            stopDetails = true;
                        }
                        GetBookmarkCountUsingFetch(nextBatchIndex);
                    }
                });
        }
    }

    /*
    li
    -div
    --div
    ---div
    ----div
    -----div
    ------a
    -------div: 多图标签、R18标签
    -------div: 里面是 img （以及 svg 动图标签）
    ------div: 里面是 like 相关的元素
    ---a: 作品标题，跳转链接
    ---div: 作者头像和昵称
    */
    // sortType: 0：收藏（喜欢）；1：点赞；2：查看
    async function renderArtworkCards(works, sortType) {
        if (works.length && imageElementTemplate == null) {
            // 先在局部变量上完成提取与校验，全部通过后才缓存为模板。
            // 若先赋值后校验，校验失败时残缺的模板会被缓存，之后切换排序方式时继续使用。
            let templateCandidate = firstImageElement.cloneNode(true);

            // 清理模板
            // image
            let control = $(templateCandidate).find('.pp-control');
            if (control == null || control.length === 0) {
                throw new Error('cannot find .pp-control in template');
            }
            let imageLink = control.find('a:first');
            let img = imageLink.find('img:first');
            let imageDiv = img.parent();
            let imageLinkDiv = imageLink.parent();
            let titleLinkParent = control.next();
            if (img == null || img.length === 0 || imageDiv == null || imageDiv.length === 0 ||
                imageLink == null || imageLink.length === 0 || imageLinkDiv == null || imageLinkDiv.length === 0 ||
                titleLinkParent == null || titleLinkParent.length === 0) {
                throw new Error('cannot find required elements in template (img/imageDiv/imageLink/imageLinkDiv/titleLinkParent)');
            }
            let titleLink = $('<a></a>');
            if (titleLinkParent.children().length == 0) {
                titleLinkParent.append(titleLink);
            } else {
                titleLink = titleLinkParent.children('a:first');
            }

            // author - 用户页可能不含作者信息，做可选处理
            let authorDiv = titleLinkParent.next();
            let authorLinkProfileImage = null;
            let authorLink = null;
            let authorName = null;
            let authorImage = null;
            if (authorDiv && authorDiv.length > 0) {
                authorLinkProfileImage = authorDiv.find('a:first');
                authorLink = authorDiv.find('a:last');
                authorName = authorLink;
                authorImage = $(authorDiv.find('img').get(0));
            }

            // others
            let bookmarkDiv = imageLink.next();
            let bookmarkSvg = bookmarkDiv.find('svg');
            let additionTagDiv = imageLink.children('div:last');

            if (!bookmarkDiv || bookmarkDiv.length === 0 || !additionTagDiv || additionTagDiv.length === 0) {
                throw new Error('cannot find bookmarkDiv or additionTagDiv in template');
            }

            let bookmarkCountDiv = additionTagDiv.clone();
            bookmarkCountDiv.css({ 'top': 'auto', 'bottom': '0px', 'width': '65%' });
            additionTagDiv.parent().append(bookmarkCountDiv);

            // 添加 class，方便后面修改内容
            img.addClass('ppImg');
            imageLink.addClass('ppImageLink');
            titleLink.addClass('ppTitleLink');
            if (authorLinkProfileImage && authorLinkProfileImage.length > 0) {
                authorLinkProfileImage.addClass('ppAuthorLinkProfileImage');
            }
            if (authorLink && authorLink.length > 0) {
                authorLink.addClass('ppAuthorLink');
            }
            if (authorName && authorName.length > 0) {
                authorName.addClass('ppAuthorName');
            }
            if (authorImage && authorImage.length > 0) {
                authorImage.addClass('ppAuthorImage');
            }
            bookmarkSvg.attr('class', bookmarkSvg.attr('class') + ' ppBookmarkSvg');
            additionTagDiv.addClass('ppAdditionTag');
            bookmarkCountDiv.addClass('ppBookmarkCount');

            img.attr('src', '');
            let animationTag = img.next();
            if (animationTag.length != 0 && animationTag.get(0).tagName == 'SVG') {
                animationTag.remove();
            }
            additionTagDiv.empty();
            bookmarkCountDiv.empty();
            bookmarkSvg.find('path:first').css('fill', 'rgb(31, 31, 31)');
            bookmarkSvg.find('path:last').css('fill', 'rgb(255, 255, 255)');
            imageDiv.find('svg').remove();

            if (g_settings.linkBlank) {
                imageLink.attr('target', '_blank');
                titleLink.attr('target', '_blank');
                if (authorLinkProfileImage && authorLinkProfileImage.length > 0) {
                    authorLinkProfileImage.attr('target', '_blank');
                }
                if (authorLink && authorLink.length > 0) {
                    authorLink.attr('target', '_blank');
                }
            }
            imageElementTemplate = templateCandidate;
        }

        const cards = document.createDocumentFragment();
        for (let i = 0; i < works.length; i++) {
            if (i && i % 50 === 0) {
                $('#pp-progress').text(Texts[g_language].nsort_sorting + ' ' + i + '/' + works.length);
                await new Promise(resolve => setTimeout(resolve, 0));
                if (location.href !== sortUrl) throw new Error('Page changed');
            }
            let li = $(imageElementTemplate.cloneNode(true));

            if (g_settings.bookmarkGroups) li.find('.ppImg,.ppAuthorImage').attr('loading', 'lazy');
            let regularUrl = works[i].url;
            if (g_settings.fullSizeThumb) {
                regularUrl = convertThumbUrlToSmall(works[i].url);
            }
            li.find('.ppImg').attr('src', regularUrl).css('object-fit', 'contain');
            li.find('.ppImageLink').attr('href', '/artworks/' + works[i].id);
            li.find('.ppTitleLink').attr('href', '/artworks/' + works[i].id).text(works[i].title);
            // 作者信息可能不存在（例如用户页），做可选处理
            let authorLinkElements = li.find('.ppAuthorLink, .ppAuthorLinkProfileImage');
            if (authorLinkElements.length > 0) {
                authorLinkElements.attr('href', '/member.php?id=' + works[i].userId).attr({ 'userId': works[i].userId, 'profileImageUrl': works[i].profileImageUrl, 'userName': works[i].userName });
            }
            let authorNameElement = li.find('.ppAuthorName');
            if (authorNameElement.length > 0) {
                authorNameElement.text(works[i].userName);
            }
            let authorImageElement = li.find('.ppAuthorImage');
            if (authorImageElement.length > 0) {
                authorImageElement.parent().attr('title', works[i].userName);
                authorImageElement.attr('src', works[i].profileImageUrl);
            }
            li.find('.pp-control').attr({ illustId: works[i].id, illustType: works[i].illustType || 0, pageCount: works[i].pageCount || 1 });
            li.find('.ppBookmarkSvg').removeAttr('bookmarkId').attr('illustId', works[i].id);
            if (works[i].bookmarkData) {
                li.find('.ppBookmarkSvg').find('path').css('fill', 'rgb(255, 64, 96)');
                li.find('.ppBookmarkSvg').attr('bookmarkId', works[i].bookmarkData.id);
            }
            if (works[i].xRestrict !== 0) {
                let R18HTML = '<div style="margin-top: 2px; margin-left: 2px;"><div style="color: rgb(255, 255, 255);font-weight: bold;font-size: 10px;line-height: 1;padding: 3px 6px;border-radius: 3px;background: rgb(255, 64, 96);">R-18</div></div>';
                li.find('.ppAdditionTag').append(R18HTML);
            }
            if (works[i].pageCount > 1) {
                let pageCountHTML = '<div style="display: flex;-webkit-box-align: center;align-items: center;box-sizing: border-box;margin-left: auto;height: 20px;color: rgb(255, 255, 255);font-size: 10px;line-height: 12px;font-weight: bold;flex: 0 0 auto;padding: 4px 6px;background: rgba(0, 0, 0, 0.32);border-radius: 10px;">\<svg viewBox="0 0 9 10" width="9" height="10" style="stroke: none;line-height: 0;font-size: 0px;fill: currentcolor;"><path d="M8,3 C8.55228475,3 9,3.44771525 9,4 L9,9 C9,9.55228475 8.55228475,10 8,10 L3,10 C2.44771525,10 2,9.55228475 2,9 L6,9 C7.1045695,9 8,8.1045695 8,7 L8,3 Z M1,1 L6,1 C6.55228475,1 7,1.44771525 7,2 L7,7 C7,7.55228475 6.55228475,8 6,8 L1,8 C0.44771525,8 0,7.55228475 0,7 L0,2 C0,1.44771525 0.44771525,1 1,1 Z"></path></svg><span style="margin-left: 2px;">' + works[i].pageCount + '</span></div>';
                li.find('.ppAdditionTag').append(pageCountHTML);
            }
            let countHtml = '';
            // 收藏数取回失败的作品没有这三项数值，显示问号而不是 undefined。
            // 2026-09-30 实测收藏页在持续限流下有 16 件作品重试 6 次后仍未取到，徽章显示为 ❤️undefined。
            const unknownCount = works[i].bookmarkCountUnavailable;
            if (sortType === -1 && Number.isFinite(works[i].bookmarkCount)) countHtml = '❤️' + works[i].bookmarkCount;
            if (sortType == 0) {
                countHtml = '❤️' + (unknownCount ? '?' : works[i].bookmarkCount);
            } else if (sortType == 1) {
                countHtml = '👍' + (unknownCount ? '?' : works[i].likeCount ?? '?');
            } else if (sortType == 2) {
                countHtml = '👀' + (unknownCount ? '?' : works[i].viewCount ?? '?');
            }
            let bookmarkCountHTML = '<div style="margin-bottom: 6px; margin-left: 2px;"><div style="color: rgb(7, 95, 166);font-weight: bold;font-size: 13px;line-height: 1;padding: 3px 6px;border-radius: 3px;background: rgb(204, 236, 255);">' + countHtml + '</div></div>';
            if (countHtml) li.find('.ppBookmarkCount').append(bookmarkCountHTML);
            else li.find('.ppBookmarkCount').remove();
            if (works[i].illustType == 2) {
                let animationHTML = '<svg viewBox="0 0 24 24" style="width: 48px; height: 48px;stroke: none;fill: rgb(255, 255, 255);line-height: 0;font-size: 0px;vertical-align: middle;position:absolute;"><circle cx="12" cy="12" r="10" style="fill: rgb(0, 0, 0);fill-opacity: 0.4;"></circle><path d="M9,8.74841664 L9,15.2515834 C9,15.8038681 9.44771525,16.2515834 10,16.2515834 C10.1782928,16.2515834 10.3533435,16.2039156 10.5070201,16.1135176 L16.0347118,12.8619342 C16.510745,12.5819147 16.6696454,11.969013 16.3896259,11.4929799 C16.3034179,11.3464262 16.1812655,11.2242738 16.0347118,11.1380658 L10.5070201,7.88648243 C10.030987,7.60646294 9.41808527,7.76536339 9.13806578,8.24139652 C9.04766776,8.39507316 9,8.57012386 9,8.74841664 Z"></path></svg>';
                li.find('.ppImg').after(animationHTML);
            }

            cards.appendChild(li[0]);
        }
        if (location.href !== sortUrl) throw new Error('Page changed');
        return cards;
    }

    function bindArtworkCards(container, beginChange) {
        // 监听加入书签点击事件，监听父节点，但是按照 <svg> 节点处理
        $(container).find('.ppBookmarkSvg').parent().on('click', function (ev) {
            if (g_csrfToken == '') {
                iLog.e('No g_csrfToken, failed to add bookmark!');
                alert('获取 Token 失败，无法添加，请到详情页操作。');
                return;
            }
            // 非公开收藏
            let restrict = 0;
            if (ev.ctrlKey) {
                restrict = 1;
            }

            let _this = $(this).children('svg:first');
            let illustId = _this.attr('illustId');
            let bookmarkId = _this.attr('bookmarkId');
            const change = beginChange?.(illustId, bookmarkId);
            if (beginChange && !change) return;
            if (bookmarkId == null || bookmarkId == '') {
                iLog.i('Add bookmark, illustId: ' + illustId);
                $.ajax('/ajax/illusts/bookmarks/add', {
                    method: 'POST',
                    complete: change?.complete,
                    contentType: 'application/json;charset=utf-8',
                    headers: { 'x-csrf-token': g_csrfToken },
                    data: '{"illust_id":"' + illustId + '","restrict":' + restrict + ',"comment":"","tags":[]}',
                    success: function (data) {
                        iLog.d('addBookmark result: ');
                        iLog.d(data);
                        if (data.error) {
                            iLog.e('Server returned an error: ' + data.message);
                            return;
                        }
                        let bookmarkId = data.body.last_bookmark_id;
                        iLog.i('Add bookmark success, bookmarkId is ' + bookmarkId);
                        _this.attr('bookmarkId', bookmarkId);
                        change?.save(bookmarkId);
                        _this.find('path').css('fill', 'rgb(255, 64, 96)');
                    }
                });
            } else {
                iLog.i('Delete bookmark, bookmarkId: ' + bookmarkId);
                $.ajax('/rpc/index.php', {
                    method: 'POST',
                    complete: change?.complete,
                    headers: { 'x-csrf-token': g_csrfToken },
                    data: { "mode": "delete_illust_bookmark", "bookmark_id": bookmarkId },
                    success: function (data) {
                        iLog.d('delete bookmark result: ');
                        iLog.d(data);
                        if (data.error) {
                            iLog.e('Server returned an error: ' + data.message);
                            return;
                        }
                        iLog.i('Delete bookmark success.');
                        _this.attr('bookmarkId', '');
                        change?.save(null);
                        _this.find('path:first').css('fill', 'rgb(31, 31, 31)');
                        _this.find('path:last').css('fill', 'rgb(255, 255, 255)');
                    }
                });
            }

            _this.parent().focus();
        });

        $(container).find('.ppAuthorLink').on('mouseenter', function (e) {
            let _this = $(this);

            function getOffset(e) {
                if (e.offsetParent) {
                    let offset = getOffset(e.offsetParent);
                    return {
                        offsetTop: e.offsetTop + offset.offsetTop,
                        offsetLeft: e.offsetLeft + offset.offsetLeft,
                    };
                } else {
                    return {
                        offsetTop: e.offsetTop,
                        offsetLeft: e.offsetLeft,
                    };
                }
            }

            let isFollowed = false;
            $.ajax('https://www.pixiv.net/ajax/user/' + _this.attr('userId') + '?full=1', {
                method: 'GET',
                async: false,
                success: function (data) {
                    if (data.error == false && data.body.isFollowed) {
                        isFollowed = true;
                    }
                },
            });

            $('.pp-authorDiv').remove();
            let pres = $('<div class="pp-authorDiv"><div class="ppa-main" style="position: absolute; top: 0px; left: 0px; border-width: 1px; border-style: solid; z-index: 1; border-color: rgba(0, 0, 0, 0.08); border-radius: 8px;"><div class=""style="    width: 336px;    background-color: rgb(255, 255, 255);    padding-top: 24px;    flex-flow: column;"><div class=""style=" display: flex; align-items: center; flex-flow: column;"><a class="ppa-authorLink"><div role="img"size="64"class=""style=" display: inline-block; width: 64px; height: 64px; border-radius: 50%; overflow: hidden;"><img class="ppa-authorImage" width="64"height="64"style="object-fit: cover; object-position: center top;"></div></a><a class="ppa-authorLink"><div class="ppa-authorName" style=" line-height: 24px; font-size: 16px; font-weight: bold; margin: 4px 0px 0px;"></div></a><div class=""style=" margin: 12px 0px 24px;"><button type="button"class="ppa-follow"style=" padding: 9px 25px; line-height: 1; border: none; border-radius: 16px; font-weight: 700; background-color: #0096fa; color: #fff; cursor: pointer;"><span style="margin-right: 4px;"><svg viewBox="0 0 8 8"width="10"height="10"class=""style=" stroke: rgb(255, 255, 255); stroke-linecap: round; stroke-width: 2;"><line x1="1"y1="4"x2="7"y2="4"></line><line x1="4"y1="1"x2="4"y2="7"></line></svg></span>关注</button></div></div></div></div></div>');
            $('body').append(pres);
            let offset = getOffset(this);
            pres.find('.ppa-main').css({ 'top': offset.offsetTop - 196 + 'px', 'left': offset.offsetLeft - 113 + 'px' });
            pres.find('.ppa-authorLink').attr('href', '/member.php?id=' + _this.attr('userId'));
            pres.find('.ppa-authorImage').attr('src', _this.attr('profileImageUrl'));
            pres.find('.ppa-authorName').text(_this.attr('userName'));
            if (isFollowed) {
                pres.find('.ppa-follow').get(0).outerHTML = '<button type="button" class="ppa-follow followed" data-click-action="click" data-click-label="follow" style="padding: 9px 25px;line-height: 1;border: none;border-radius: 16px;font-size: 14px;font-weight: 700;cursor: pointer;">关注中</button>';
            }
            pres.find('.ppa-follow').attr('userId', _this.attr('userId'));
            pres.on('mouseleave', function (e) {
                $(this).remove();
            }).on('mouseenter', function () {
                $(this).addClass('mouseenter');
            });

            pres.find('.ppa-follow').on('click', function () {
                let userId = $(this).attr('userId');
                if ($(this).hasClass('followed')) {
                    // 取关
                    $.ajax('https://www.pixiv.net/rpc_group_setting.php', {
                        method: 'POST',
                        headers: { 'x-csrf-token': g_csrfToken },
                        data: 'mode=del&type=bookuser&id=' + userId,
                        success: function (data) {
                            iLog.d('delete bookmark result: ');
                            iLog.d(data);

                            if (data.type == 'bookuser') {
                                $('.ppa-follow').get(0).outerHTML = '<button type="button"class="ppa-follow"style=" padding: 9px 25px; line-height: 1; border: none; border-radius: 16px; font-weight: 700; background-color: #0096fa; color: #fff; cursor: pointer;"><span style="margin-right: 4px;"><svg viewBox="0 0 8 8"width="10"height="10"class=""style=" stroke: rgb(255, 255, 255); stroke-linecap: round; stroke-width: 2;"><line x1="1"y1="4"x2="7"y2="4"></line><line x1="4"y1="1"x2="4"y2="7"></line></svg></span>关注</button>';
                            }
                            else {
                                iLog.e('Delete follow failed!');
                            }
                        }
                    });
                } else {
                    // 关注
                    $.ajax('https://www.pixiv.net/bookmark_add.php', {
                        method: 'POST',
                        headers: { 'x-csrf-token': g_csrfToken },
                        data: 'mode=add&type=user&user_id=' + userId + '&tag=&restrict=0&format=json',
                        success: function (data) {
                            iLog.d('addBookmark result: ');
                            iLog.d(data);
                            // success
                            if (data.length === 0) {
                                $('.ppa-follow').get(0).outerHTML = '<button type="button" class="ppa-follow followed" data-click-action="click" data-click-label="follow" style="padding: 9px 25px;line-height: 1;border: none;border-radius: 16px;font-size: 14px;font-weight: 700;cursor: pointer;">关注中</button>';
                            } else {
                                iLog.e('Follow failed!');
                            }
                        }
                    });
                }
            });
        }).on('mouseleave', function (e) {
            setTimeout(function () {
                if (!$('.pp-authorDiv').hasClass('mouseenter')) {
                    $('.pp-authorDiv').remove();
                }
            }, 200);
        });
    }

    async function groupArtworks() {
        const lookup = groupLookup('illust', sortSource, page => getArtworkAjaxUrl(currentSearchWord, page,
            currentApiType, useLegacyArtworkUrlRule), sortUrl);
        const source = bookmarkGroupSource(lookup, isOwnBookmarkPage);
        const pending = new Map();
        const cache = groupCountCache();
        async function detail(id, task) {
            const key = String(id);
            while (!pending.has(key) && pending.size >= effectiveMaxXhr) {
                // 失败由原请求报告。等到有空位后，重新检查是否仍需发送。
                await Promise.race(pending.values()).catch(() => {});
                await task.checkpoint();
            }
            if (!pending.has(key)) {
                const request = fetchIllustDetail(id, task.background).then(json => {
                    if (!json?.error) cache?.save(key, json?.body?.bookmarkCount);
                    return json;
                }).finally(() => pending.delete(key));
                pending.set(key, request);
            }
            return pending.get(key);
        }
        async function prepare(rows, profile, order, progress, task) {
            let details = 0;
            if (groupNeedsCounts(profile, order)) {
                if (!task.background) stopDetails = false;
                const capacity = () => Math.min(effectiveMaxXhr, detailCooldown.capacity());
                details = await loadGroupDetails(rows, detail, capacity, progress, order, task, cache);
            }
            await task.checkpoint();
            task.report(0, 0, 'sorting');
            const result = await artworkSorter(rows, profile, true, () => getFollowingOfCurrentUser(task))(order);
            return { ...result, details };
        }
        await mountBookmarkGroups({ content: 'illust', source, cache, grid: imageContainer, startPage: currentPage,
            pager: Pages[g_pageType].GetPageSelector(), prepare, render: renderArtworkCards,
            bind(container, beginChange) {
                bindArtworkCards(container, beginChange);
                if (g_settings.enablePreview) PixivPreview(container);
            },
            ready: callback,
        });
    }

    let clearAndUpdateWorks = function (sortType = g_settings.resumeSortType || 0) {
        filterAndSort(sortType).then(async function () {
            if (location.href !== sortUrl) return;
            let container = Pages[g_pageType].GetImageListContainer();
            // 网格若已脱离页面，不能把结果插入旧网格。
            if (!container?.isConnected) {
                abortSort('cannot find image container for current page type');
                return;
            }
            const cards = await renderArtworkCards(works, sortType);
            if (location.href !== sortUrl) return;
            $(container)[0].replaceChildren(cards);
            if (!$('#sortTypeButtons').length) updateArtworkPager();

            bindArtworkCards(container);

            if (works.length === 0) {
                // 保留网格本身，供下方插入取消排序按钮。替换 outerHTML 会使引用脱离文档。
                const grid = $(container)[0];
                const empty = document.createElement(grid.localName === 'ul' ? 'li' : 'div');
                empty.style.cssText = 'grid-column:1/-1;width:100%;padding:32px 0;text-align:center;color:var(--charcoal-text1)';
                empty.textContent = Texts[g_language].sort_noWork.replace('%1', worksCount);
                grid.appendChild(empty);
            }

            // 恢复显示
            $('#pp-loading').remove();
            $(container).show();

            // 移除 pixiv 对网格中靠后卡片的隐藏，确保所有排序后的作品都能显示。
            // pixiv 以 insertRule 注入形如 .类名:nth-child(n+N) { display: none; } 的规则，不出现在 <style> 文本中。
            // 2026-10-05 实测：收藏页与用户页标签为 .duGQBZ 的 n+61，用户主页为 .XmacQ 的 n+25，
            // 窄屏另有 n+21 与 n+9。类名与阈值因页面而异，且随 pixiv 的构建变化，所以不逐条按类名覆盖，
            // 而是给重建后的网格打标记类，统一覆盖其直接子项。重建出的每张卡片都是筛选后应当显示的作品，
            // 强制显示不会露出被筛掉的内容。搜索页的网格子项不是 li，不受影响，该页本来也没有这类限制。
            $(container).addClass('pp-sorted-grid');
            const styleId = 'pp-remove-nth-child-limit';
            if (!document.getElementById(styleId)) {
                const style = document.createElement('style');
                style.id = styleId;
                style.textContent = '.pp-sorted-grid > li { display: list-item !important; }';
                document.head.appendChild(style);
            }

            if ($('#sortTypeButtons').length == 0) {
                let sortDiv = $('<div id="sortTypeButtons" class="mx-auto [width:calc(var(--columns)*80px+(var(--columns)-1)*24px)] box-border" style="display:flex; margin-bottom: 10px;"></div>');
                let bookmarkSortButton = $('<div style="cursor: pointer; box-sizing: border-box;text-decoration: none;display: flex;-webkit-box-align: center;align-items: center;border-radius: 4px;height: 40px;padding-right: 24px;padding-left: 24px;color: var(--charcoal-text5);background-color: rgb(131, 126, 200);">' + Texts[g_language].sort_sortByBookmark + '</div>');
                let likeSortButton = $('<div style="cursor: pointer; box-sizing: border-box;text-decoration: none;display: flex;-webkit-box-align: center;align-items: center;border-radius: 4px;height: 40px;padding-right: 24px;padding-left: 24px;color: var(--charcoal-text5);background-color: rgb(200, 126, 173); margin-left: 10px;">' + Texts[g_language].sort_sortByLike + '</div>');
                let viewSortButton = $('<div style="cursor: pointer; box-sizing: border-box;text-decoration: none;display: flex;-webkit-box-align: center;align-items: center;border-radius: 4px;height: 40px;padding-right: 24px;padding-left: 24px;color: var(--charcoal-text5);background-color: rgb(130, 200, 126); margin-left:10px">' + Texts[g_language].sort_sortByView + '</div>');
                bookmarkSortButton.click(() => clearAndUpdateWorks(0));
                likeSortButton.click(() => clearAndUpdateWorks(1));
                viewSortButton.click(() => clearAndUpdateWorks(2));
                if (works.length) sortDiv.append(bookmarkSortButton, likeSortButton, viewSortButton);
                SortControls.appendCancel(sortDiv, sortedStats);
                $(container).before(sortDiv);
            }

            Pages[g_pageType].ProcessPageElements();

            // 监听键盘的左右键，用来翻页
            $(document).keydown(function (e) {
                if (g_settings.pageByKey != 1) {
                    return;
                }
                if (e.keyCode == 39) {
                    let btn = $('.pp-nextPage');
                    if (btn.length < 1 || btn.attr('hidden') == 'hidden') {
                        return;
                    }
                    // 很奇怪不能用 click()
                    location.href = btn.attr('href');
                } else if (e.keyCode == 37) {
                    let btn = $('.pp-prevPage');
                    if (btn.length < 1 || btn.attr('hidden') == 'hidden') {
                        return;
                    }
                    location.href = btn.attr('href');
                }
            });

            if (callback) {
                callback();
            }
        }).catch(abortSort);
    }
};

/* ---------------------------------------- 小说 ---------------------------------------- */
function PixivNS(callback) {
    const startUrl = location.href;
    let activeGrid;
    let reachedEnd = false;
    let pageRange = null;
    let loading;

    function getSearchParamsWithoutPage() {
        return location.search.substr(1)
            .split('&')
            .filter(p => !/^(p|q|type|word)=/.test(p))
            .join('&');
    }

    function isLegacyNovelSearchPage() {
        if (/\/tags\/[^/]+\/novels/.test(location.pathname)) {
            return true;
        }
        return false;
    }

    function getNovelAjaxUrl(key, page, useLegacyUrlRule) {
        let pageParams = new URLSearchParams(location.search);
        let apiParams = new URLSearchParams();
        let sMode = pageParams.get('s_mode') || 's_tag_full';
        let sModeMap = {
            'tag_full': 's_tag_full',
            's_tag_full': 's_tag_full',
            'tag_tc': 's_tag',
            's_tag_tc': 's_tag',
            // 小说接口的 s_tag 含标题和简介，标签部分一致使用 s_tag_only。
            'tag': 's_tag_only',
            's_tag': 's_tag',
            'tag_only': 's_tag_only',
            's_tag_only': 's_tag_only',
            'content': 's_tc',
            's_tc': 's_tc'
        };
        sMode = sModeMap[sMode] || 's_tag_full';

        apiParams.set('order', pageParams.get('order') || 'date_d');
        apiParams.set('mode', pageParams.get('mode') || 'all');
        apiParams.set('p', page);
        apiParams.set('ai_type', pageParams.get('ai_type') || '0');
        apiParams.set('csw', pageParams.get('csw') || '0');
        apiParams.set('s_mode', sMode);
        apiParams.set('gs', pageParams.get('gs') || '0');
        let pageLang = pageParams.get('lang');
        if (!pageLang) {
            pageLang = $('html').attr('lang');
            if (pageLang && pageLang.indexOf('-') != -1) {
                pageLang = pageLang.split('-')[0];
            }
        }
        apiParams.set('lang', pageLang || 'zh');

        ['scd', 'ecd', 'blt', 'bgt', 'tlt', 'tgt', 'wlt', 'wgt', 'rlt', 'rgt', 'original_only', 'genre', 'work_lang', 'replaceable_only']
            .forEach(function (param) {
                let value = pageParams.get(param);
                if (value != null && value !== '') {
                    apiParams.set(param, value);
                }
            });

        let passthroughIgnore = ['q', 'type', 'word', 'p', 'order', 'mode', 'ai_type', 'csw', 's_mode', 'gs', 'lang'];
        pageParams.forEach(function (value, param) {
            if (passthroughIgnore.includes(param)) {
                return;
            }
            apiParams.set(param, value);
        });

        return location.origin + '/ajax/search/novels/' + encodeURIComponent(key) + '?' + apiParams.toString();
    }

    // 2026-12-16 搜索页实测：原站标题与简介都多了一层 flex 包装，向包装层写 HTML
    // 会让链接、换行和文本分别参加横向布局。只复用网格槽位，不复制首件作品的内容或事件。
    function getNovelTemplate(ul) {
        const slot = ul.children().filter(function () {
            return this.querySelector('a[href*="/novel/show.php?id="]');
        })[0];
        if (!slot) throw new Error('Novel grid has no usable card');
        const root = document.createElement(slot.localName);
        root.className = slot.className;
        root.classList.remove('ppd-workThumbnail');
        root.classList.add('pp-novel-card');
        if (!document.getElementById('pp-novel-style')) {
            const style = document.createElement('style');
            style.id = 'pp-novel-style';
            style.textContent = `
.pp-novel-card {
    display: flex !important; align-items: flex-start; min-width: 0; max-width: 100%;
    gap: 16px; box-sizing: border-box; color: var(--charcoal-text1);
    content-visibility: auto; contain-intrinsic-block-size: auto 180px;
}
.pp-novel-card a { text-decoration: none; color: var(--charcoal-text1); }
.pp-novel-card a:hover { text-decoration: underline; }
.pp-novel-card .pns-cover { flex: 0 0 min(80px, 24%); }
.pp-novel-card .pns-img { width: 100%; aspect-ratio: 5/7; object-fit: cover; border-radius: 8px; display: block; }
.pp-novel-card .pns-body { flex: 1 1 0; min-width: 0; overflow-wrap: anywhere; }
.pp-novel-card .pns-series, .pp-novel-card .pns-author {
    display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    font-size: 13px; line-height: 20px; color: var(--charcoal-text2);
}
.pp-novel-card .pns-avatar { width: 16px; height: 16px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
.pp-novel-card .pns-title, .pp-novel-card .pns-tag-list, .pp-novel-card .pns-desc {
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
    overflow: hidden; white-space: normal; word-break: normal; overflow-wrap: anywhere;
}
.pp-novel-card .pns-title { font-size: 16px; font-weight: bold; line-height: 22px; max-height: 44px; }
.pp-novel-card .pns-tag-list { font-size: 13px; line-height: 20px; max-height: 40px; margin-top: 4px; }
.pp-novel-card .pns-tag-list a { color: var(--charcoal-text-link, var(--charcoal-text2)); margin-right: 8px; }
.pp-novel-card .pns-tag-list .pns-rating { color: var(--charcoal-text-danger, #ff4060); font-weight: bold; }
.pp-novel-card .pns-desc {
    -webkit-line-clamp: 3; font-size: 14px; line-height: 21px; max-height: 63px;
    color: var(--charcoal-text2); margin-top: 4px;
}
.pp-novel-card .pns-desc a { color: var(--charcoal-text2); text-decoration: underline; }
.pp-novel-card .pns-meta {
    display: flex; gap: 4px 10px; align-items: center; flex-wrap: wrap; font-size: 12px;
    color: var(--charcoal-text2); line-height: 18px; margin-top: 4px;
}
.pp-novel-card .pns-like { margin-left: auto; cursor: pointer; border: 0; padding: 4px; background: transparent; display: flex; }
.pp-novel-card .pns-like svg { width: 22px; height: 22px; }
.pp-novel-card .pns-like:not([bookmark-id]) path { fill: none !important; stroke: var(--charcoal-text2); stroke-width: 2; }
.pp-novel-card .pns-like[bookmark-id] path { fill: #ff4060; }
.pp-novel-card .pns-like:hover path { stroke: #ff4060; }
`;
            document.head.appendChild(style);
        }
        root.innerHTML = `<a class="pns-link pns-cover"><img class="pns-img" loading="lazy" alt=""></a>
            <div class="pns-body">
                <a class="pns-series"></a>
                <a class="pns-link pns-title"></a>
                <a class="pns-author"></a>
                <div class="pns-tag-list"></div>
                <div class="pns-desc"></div>
                <div class="pns-meta">
                    <span class="pns-text-count"></span><span class="pns-reading-time"></span>
                    <span class="pns-bookmark-div">♥ <span class="pns-bookmark-count"></span></span>
                    <button class="pns-like" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13Z"/></svg></button>
                </div>
            </div>`;
        return root;
    }

    // 仅重建纯文本、换行和安全的链接。忽略接口给出的样式、事件及其他活动内容。
    function fillDescription(target, html) {
        const parsed = document.createElement('template');
        parsed.innerHTML = html || '';
        for (const node of parsed.content.querySelectorAll('script,style,iframe,object')) node.remove();
        for (const node of parsed.content.querySelectorAll('br,p,div')) node.before(' ');
        const walker = document.createTreeWalker(parsed.content, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const href = node.parentElement?.closest('a')?.getAttribute('href');
            if (href && /^(https?:\/\/|\/(?![\/\\]))/i.test(href)) {
                const link = document.createElement('a');
                link.href = href;
                link.rel = 'noopener noreferrer';
                link.textContent = node.data;
                target.append(link);
            } else {
                target.append(node.data);
            }
        }
        target.title = target.textContent.trim();
        if (!target.title) target.remove();
    }

    function fillTemplate(template, novel, search) {
        const card = template.cloneNode(true);
        const find = selector => card.querySelector(selector);
        const href = '/novel/show.php?id=' + novel.id;
        find('.pns-cover').href = href;
        if (novel.url) find('.pns-img').src = novel.url;
        const title = find('.pns-title');
        title.href = href;
        title.textContent = title.title = novel.title || '';
        const series = find('.pns-series');
        if (novel.seriesId && novel.seriesTitle) {
            series.href = '/novel/series/' + novel.seriesId;
            series.textContent = series.title = novel.seriesTitle;
        } else {
            series.remove();
        }
        const author = find('.pns-author');
        author.href = '/users/' + novel.userId;
        if (novel.profileImageUrl) {
            const avatar = document.createElement('img');
            avatar.className = 'pns-avatar';
            avatar.alt = '';
            avatar.loading = 'lazy';
            avatar.src = novel.profileImageUrl;
            author.append(avatar);
        }
        author.append(novel.userName || '');
        const count = novel.useWordCount ? novel.wordCount : novel.textCount;
        const lang = (document.documentElement.lang || 'zh').split('-')[0];
        const units = { zh: ['字', '词'], ja: ['文字', '語'], ru: [' зн.', ' слов'], en: [' chars', ' words'] };
        find('.pns-text-count').textContent = count == null ? '' : formatCount(count) + (units[lang] || units.en)[novel.useWordCount ? 1 : 0];
        const reading = formatReadingTime(novel.readingTime);
        if (reading && novel.readingTime != null) find('.pns-reading-time').textContent = reading;
        else find('.pns-reading-time').remove();
        find('.pns-bookmark-count').textContent = formatCount(novel.bookmarkCount || 0);
        const tags = find('.pns-tag-list');
        for (const tag of novel.tags || []) {
            const link = document.createElement('a');
            link.href = search == null ? '/tags/' + encodeURIComponent(tag) + '/novels' :
                '/search?q=' + encodeURIComponent(tag) + '&type=novel' + (search ? '&' + search : '');
            link.textContent = tag;
            if (tag === 'R-18' || tag === 'R-18G') link.className = 'pns-rating';
            tags.append(link, ' ');
        }
        fillDescription(find('.pns-desc'), novel.description);
        const like = find('.pns-like');
        like.setAttribute('aria-label', ({ zh: '收藏', en: 'Bookmark', ja: 'ブックマーク', ru: 'Закладка' })[lang] || 'Bookmark');
        like.setAttribute('novel-id', novel.id);
        if (novel.bookmarkData) like.setAttribute('bookmark-id', novel.bookmarkData.id);
        if (g_settings.linkBlank) card.querySelectorAll('a').forEach(a => { a.target = '_blank'; });
        return card;
    }


    async function getNovelByPage(key, from, to) {
        const useLegacy = isLegacyNovelSearchPage();
        const list = [];
        const seen = new Set();
        for (let page = from; page < to; page++) {
            if (location.href !== startUrl) throw new Error('Page changed');
            if (loading) updateProgress(Texts[g_language].nsort_getWorks.replace('1%', page - from + 1).replace('2%', to - from));
            const json = await fetchPixivListJson(getNovelAjaxUrl(key, page, useLegacy));
            const rows = json.body.novel?.data;
            if (!Array.isArray(rows)) throw new Error('Invalid novel list on page ' + page);
            if (page === from) pageRange = searchPageRange('novel', from, json.body.novel);
            if (!rows.length) {
                reachedEnd = true;
                break;
            }
            if (pageRange && page >= pageRange.lastPage) reachedEnd = true;
            for (const novel of rows) {
                if (!novel?.id || novel.isMasked || seen.has(String(novel.id))) continue;
                seen.add(String(novel.id));
                list.push(novel);
            }
            if (reachedEnd) break;
        }
        return list;
    }

    // ignoreHideFavorite 用于自己的收藏页：那里每件作品都已收藏，「隐藏已收藏」会把整页清空。
    function sortNovel(list, ignoreHideFavorite, stats = {}, settings = g_settings, original = false) {
        updateProgress(Texts[g_language].nsort_sorting);
        // 排序
        if (!original) list.sort(function (a, b) {
            let bookmarkA = a.bookmarkCount;
            let bookmarkB = b.bookmarkCount;
            if (!bookmarkA) {
                bookmarkA = 0;
            }
            if (!bookmarkB) {
                bookmarkB = 0;
            }
            if (bookmarkA > bookmarkB) {
                return -1;
            }
            if (bookmarkA < bookmarkB) {
                return 1;
            }
            return 0;
        });
        // 表达式与列表在遍历前处理一次，无效表达式记录警告并视为未启用。
        let tagRegex = null;
        if (settings.novelHideByTag && settings.novelHideByTagRegex && settings.novelHideByTagRegex.trim() !== '') {
            try {
                tagRegex = new RegExp(settings.novelHideByTagRegex);
            } catch (err) {
                iLog.w('Invalid novelHideByTagRegex: ' + settings.novelHideByTagRegex);
            }
        }
        const hideUsers = settings.novelHideByUser && new Set(parseUserIds(settings.novelHideByUserList));
        // 列表已按作品 ID 去重。每项独立命中，合计按实际移除的作品计数。
        Object.assign(stats, { input: list.length, below: 0, tags: 0, users: 0, ai: 0, primary: 0, ignoreFavorite: ignoreHideFavorite });
        let tagFilteredCount = 0;
        const filteredList = list.filter(e => {
            const count = e.bookmarkCount;
            const outside = (count || 0) < settings.novelFavFilter ||
                (settings.novelFavMax > 0 && count >= settings.novelFavMax);
            const tag = tagRegex && Array.isArray(e.tags) && tagRegex.test(e.tags);
            const user = hideUsers && e.userId != null && hideUsers.has(String(e.userId));
            const ai = (settings.novelAiFilter || settings.novelAiOnly) &&
                matchesAiExclusion(e.aiType, settings.novelAiFilter, settings.novelAiOnly);
            if (ai) stats.ai++;
            if (outside) stats.below++;
            if (tag) tagFilteredCount++;
            if (user) stats.users++;
            if (outside || tag || user || ai) {
                stats.primary++;
                return false;
            }
            return !(settings.novelHideFavorite && e.bookmarkData && !ignoreHideFavorite);
        });
        stats.total = list.length - filteredList.length;
        stats.tags = tagFilteredCount;
        if (settings.novelHideByTag) {
            iLog.i(tagFilteredCount + ' novels were hide by tag.');
        }
        if (settings.novelHideByUser) {
            iLog.i(stats.users + ' novels were hide by user.');
        }
        return filteredList;
    }

    async function renderNovelCards(list, template, isSearch, total) {
        const fragment = document.createDocumentFragment();
        if (list.length) {
            const search = isSearch ? getSearchParamsWithoutPage() : null;
            for (let i = 0; i < list.length; i++) {
                if (i && i % 50 === 0) {
                    updateProgress(Texts[g_language].nsort_sorting + ' ' + i + '/' + list.length);
                    await new Promise(resolve => setTimeout(resolve, 0));
                    if (location.href !== startUrl) throw new Error('Page changed');
                }
                fragment.appendChild(fillTemplate(template, list[i], search));
            }
        } else if (total !== undefined) {
            const empty = document.createElement(activeGrid[0].localName === 'ul' ? 'li' : 'div');
            empty.style.cssText = 'grid-column:1/-1;width:100%;padding:32px 0;text-align:center;color:var(--charcoal-text1)';
            empty.textContent = Texts[g_language].sort_noWork.replace('%1', total);
            fragment.appendChild(empty);
        }
        return fragment;
    }

    function bindNovelCards(ul, beginChange) {
        ul.off('click.ppNovel', '.pns-like').on('click.ppNovel', '.pns-like', function () {
            const like = $(this);
            if (!g_csrfToken) {
                iLog.e('No g_csrfToken, failed to add bookmark!');
                alert('获取 Token 失败，无法添加，请到详情页操作。');
                return;
            }
            const novelId = like.attr('novel-id');
            const bookmarkId = like.attr('bookmark-id');
            const change = beginChange?.(novelId, bookmarkId);
            if (beginChange && !change) return;
            this.disabled = true;
            const request = bookmarkId ? deleteBookmark(like, bookmarkId, change) : addBookmark(like, novelId, change);
            request.always(() => {
                this.disabled = false;
                change?.complete();
            });
            this.blur();
        });
    }

    async function groupNovels(src, first, own, key) {
        const template = getNovelTemplate(activeGrid);
        const search = src.kind === 'search';
        const lookup = groupLookup('novel', src, page => getNovelAjaxUrl(key, page, isLegacyNovelSearchPage()), startUrl);
        const source = bookmarkGroupSource(lookup, own);
        await mountBookmarkGroups({ content: 'novel', source, grid: activeGrid[0], startPage: first,
            pager: search ? Pages[PageType.NovelSearch].GetPageSelector() : findWorksGridCommon().pageSelector,
            prepare(rows, profile, order, progress) {
                progress(0, 0, 'sorting');
                const stats = {};
                return { rows: sortNovel(rows, true, stats, profile, order === -1), stats, details: 0 };
            },
            render: rows => renderNovelCards(rows, template, search),
            bind: (container, beginChange) => bindNovelCards($(container), beginChange),
            ready() { loading = null; },
        });
    }

    async function rearrangeNovel(list, total, isSearch) {
        const ul = activeGrid;
        const fragment = await renderNovelCards(list, list.length ? getNovelTemplate(ul) : null, isSearch, total);
        if (location.href !== startUrl || !ul[0].isConnected) throw new Error('Novel grid changed');
        // 成功后再停掉单页筛选，避免失败时影响原卡片。
        if (g_novelFavFilterStop) {
            g_novelFavFilterStop();
            g_novelFavFilterStop = null;
        }
        ul[0].replaceChildren(fragment);
        bindNovelCards(ul);
        iLog.i('Novel sort complete: ' + list.length + '/' + total);
    }

    function getKeyWord() {
        let tagsMatch = location.pathname.match(/\/tags\/([^/]+)\/novels/);
        if (tagsMatch) {
            return decodeURIComponent(tagsMatch[1]);
        }
        let word = new URLSearchParams(location.search).get('q');
        return word ? word : '';
    }

    function showLoading() {
        let ul = activeGrid;
        ul.hide().before('<div id="pp-loading" style="width:100%;text-align:center;"><img src="' + g_loadingImage + '" /><p id="pp-progress" style="text-align: center;font-size: large;font-weight: bold;padding-top: 10px;color: var(--charcoal-text1);">0%</p></div>');
        loading = ul.prev('#pp-loading');
    }

    function hideLoading() {
        loading?.remove();
        activeGrid.show();
    }

    function restore(err) {
        hideLoading();
        if (location.href === startUrl) showSortFailure(activeGrid, err, main);
    }

    function updateProgress(msg) {
        if (loading) loading.find('#pp-progress').text(msg);
    }

    function addBookmark(element, novelId, change) {
        iLog.i('add bookmark: ' + novelId);
        return $.ajax('/ajax/novels/bookmarks/add', {
            method: 'POST',
            contentType: 'application/json;charset=utf-8',
            headers: { 'x-csrf-token': g_csrfToken },
            data: JSON.stringify({ novel_id: novelId, restrict: 0, comment: '', tags: [] }),
            success: function (data) {
                iLog.d('add novel bookmark result: ');
                iLog.d(data);
                if (data.error) {
                    iLog.e('Server returned an error: ' + data.message);
                    return;
                }
                let bookmarkId = data.body;
                iLog.i('Add novel bookmark success, bookmarkId is ' + bookmarkId);
                element.attr('bookmark-id', bookmarkId);
                change?.save(bookmarkId);
                element.find('path:first').css('color', 'rgb(255, 64, 96)');
                element.find('path:last').css('fill', 'rgb(255, 64, 96)');
            }
        });
    }

    function deleteBookmark(element, bookmarkId, change) {
        iLog.i('delete bookmark: ' + bookmarkId);
        return $.ajax('/ajax/novels/bookmarks/delete', {
            method: 'POST',
            headers: { 'x-csrf-token': g_csrfToken },
            data: { 'del': 1, 'book_id': bookmarkId },
            success: function (data) {
                iLog.d('delete novel bookmark result: ');
                iLog.d(data);
                if (data.error) {
                    iLog.e('Server returned an error: ' + data.message);
                    return;
                }
                iLog.i('delete novel bookmark success');
                element.removeAttr('bookmark-id');
                change?.save(null);
                element.find('path:first').css('color', 'rgb(31, 31, 31)');
                element.find('path:last').css('fill', 'rgb(255, 255, 255)');
            }
        });
    }

    // pagerOverride 供用户页与收藏页传入各自的分页控件，缺省时沿用小说搜索页的分页控件。
    function changePageSelector(pagerOverride) {
        let pager = pagerOverride || Pages[PageType.NovelSearch].GetPageSelector();
        if (!pager || !pager.length || pager.find('a').length < 3) {
            iLog.d('No novel pager on this page.');
            return;
        }
        let left = pager.find('a:first').clone().attr('aria-disabled', 'false').removeAttr('hidden').addClass('pp-prevPage');
        let right = pager.find('a:last').clone().attr('aria-disabled', 'false').removeAttr('hidden').addClass('pp-nextPage');
        let normal = pager.find('a').eq(1).clone().removeAttr('href');
        let href = location.href;
        let match = href.match(/[?&]p=(\d+)/);
        let page = 1;
        if (match) {
            page = parseInt(match[1]);
        } else {
            if (location.search == '') {
                href += '?p=1';
            } else {
                href += '&p=1';
            }
        }
        pager.empty();
        let lp = Math.max(1, page - g_settings.novelPageCount);
        setPageLink(left, href.replace('?p=' + page, '?p=' + lp).replace('&p=' + page, '&p=' + lp), page === 1);
        pager.append(left);
        let s = 'Previewer';
        for (let i = 0; i < s.length; ++i) {
            let n = normal.clone().text(s[i]);
            pager.append(n);
        }
        let rp = page + g_settings.novelPageCount;
        setPageLink(right, href.replace('?p=' + page, '?p=' + rp).replace('&p=' + page, '&p=' + rp), reachedEnd);
        pager.append(right);
    }

    function listnerToKeyBoard() {
        $(document).off('keydown.ppNovel').on('keydown.ppNovel', function (e) {
            if (g_settings.pageByKey != 1) {
                return;
            }
            if (e.keyCode == 39) {
                let btn = $('.pp-nextPage');
                if (btn.length < 1 || btn.attr('hidden') == 'hidden') {
                    return;
                }
                location.href = btn.attr('href');
            } else if (e.keyCode == 37) {
                let btn = $('.pp-prevPage');
                if (btn.length < 1 || btn.attr('hidden') == 'hidden') {
                    return;
                }
                location.href = btn.attr('href');
            }
        });
    }

    /* ---------- 用户页与收藏页的小说排序 ----------
     * 用户和收藏列表共用搜索页的渲染。列表条目已含 bookmarkCount，无需请求单件详情。 */

    // 2026-09-30 实测：收藏页翻页时 pixiv 请求 novels/bookmarks?offset=30&limit=30，
    // 用户页小说子标签的网格为 30 个 li。设计文档中的 24 为推测值，以实测为准。
    const USER_NOVEL_PAGE_SIZE = worksPerPage('novel');

    // 阅读时长的显示格式，依据 2026-09-30 在中文界面下的实测：readingTime 为秒数，
    // 3131 秒显示为「52分钟」，4245 秒显示为「1小时10分钟」，即按分钟向下取整后拆分小时。
    // 其余界面语言的格式未取证，返回 null，由调用方隐藏该字段而不是显示可能错误的文本。
    function formatReadingTime(seconds) {
        if (!/^zh/.test(document.documentElement.lang || '')) {
            return null;
        }
        let minutes = Math.floor(Number(seconds) / 60);
        if (!Number.isFinite(minutes) || minutes < 0) {
            return null;
        }
        let hours = Math.floor(minutes / 60);
        return (hours > 0 ? hours + '小时' : '') + (minutes % 60) + '分钟';
    }

    function formatCount(n) {
        let v = Number(n);
        return Number.isFinite(v) ? v.toLocaleString('en-US') : String(n);
    }

    // pages 为要取的页数，缺省取设置的统计页数。收藏数独立筛选只取当前页，传 1。
    async function collectUserListNovels(source, currentPage, pages) {
        let pageCount = pages || g_settings.novelPageCount;
        let lang = (document.documentElement.lang || 'zh').split('-')[0];
        let collected = [];
        if (source.kind === 'bookmark') {
            for (let k = 0; k < pageCount; k++) {
                if (location.href !== startUrl) throw new Error('Page changed');
                updateProgress(Texts[g_language].sort_getWorks.replace('%1', k + 1).replace('%2', pageCount));
                let offset = (currentPage - 1 + k) * USER_NOVEL_PAGE_SIZE;
                let json = await fetchPixivListJson('/ajax/user/' + source.userId + '/novels/bookmarks?tag=' + encodeURIComponent(source.tag) +
                    '&offset=' + offset + '&limit=' + USER_NOVEL_PAGE_SIZE + '&rest=' + source.rest +
                    '&order=' + encodeURIComponent(source.order) + '&mode=' + encodeURIComponent(source.mode) + '&lang=' + lang);
                if (!Array.isArray(json.body.works)) throw new Error('Invalid novel bookmark list');
                if (k === 0) pageRange = listPageRange(currentPage, json.body.total, USER_NOVEL_PAGE_SIZE);
                collected.push(...json.body.works);
                if (!json.body.works.length || offset + USER_NOVEL_PAGE_SIZE >= json.body.total) {
                    reachedEnd = true;
                    break;
                }
            }
        } else {
            // profile/all 的 body.novels 为以小说 id 为键的对象；profile/novels 按 id 批量返回列表项，
            // 2026-09-30 实测其条目含 bookmarkCount。
            let all = await fetchPixivListJson('/ajax/user/' + source.userId + '/profile/all?lang=' + lang);
            let ids = Object.keys(all.body.novels || {}).sort(function (a, b) { return Number(b) - Number(a); });
            pageRange = listPageRange(currentPage, ids.length, USER_NOVEL_PAGE_SIZE);
            let start = (currentPage - 1) * USER_NOVEL_PAGE_SIZE;
            let pageIds = ids.slice(start, start + pageCount * USER_NOVEL_PAGE_SIZE);
            reachedEnd = start + pageIds.length >= ids.length;
            for (let i = 0; i < pageIds.length; i += USER_NOVEL_PAGE_SIZE) {
                if (location.href !== startUrl) throw new Error('Page changed');
                updateProgress(Texts[g_language].sort_getWorks.replace('%1', i / USER_NOVEL_PAGE_SIZE + 1).replace('%2', Math.ceil(pageIds.length / USER_NOVEL_PAGE_SIZE)));
                let query = pageIds.slice(i, i + USER_NOVEL_PAGE_SIZE).map(function (id) { return 'ids%5B%5D=' + id; }).join('&');
                let json = await fetchPixivListJson('/ajax/user/' + source.userId + '/profile/novels?' + query + '&lang=' + lang);
                if (!json.body.works) throw new Error('Invalid novel profile list');
                collected.push(...Object.values(json.body.works));
            }
        }
        let seen = new Set();
        return collected.filter(function (n) {
            if (!n || !n.id || n.isMasked || seen.has(String(n.id))) {
                return false;
            }
            seen.add(String(n.id));
            return true;
        });
    }

    function mainUserList(source) {
        const ul = activeGrid;
        let isOwnBookmarkPage = false;
        if (source.kind === 'bookmark') {
            try {
                isOwnBookmarkPage = String(dataLayer[0].user_id) === source.userId;
            } catch (e) {
                iLog.w('Cannot determine login user id, treating bookmark page as not own.');
            }
        }
        let currentPage = getCurrentPage();
        iLog.i('Novel sort source: ' + JSON.stringify(source) + ', page ' + currentPage + '.');

        showLoading();
        SortControls.attachStop('novel');
        if (g_settings.bookmarkGroups) {
            groupNovels(source, currentPage, isOwnBookmarkPage).catch(restore);
            return;
        }
        collectUserListNovels(source, currentPage).then(async function (list) {
            if (location.href !== startUrl) throw new Error('Page changed');
            const stats = { pageRange };
            await rearrangeNovel(sortNovel(list, isOwnBookmarkPage, stats), list.length, false);
            hideLoading();
            SortControls.showNovelCancel(ul, stats);
            const pager = $(findWorksGridCommon().pageSelector);
            if (pager.length > 0) changePageSelector(pager);
            listnerToKeyBoard();
        }).catch(restore);
    }

    /* ---------- 收藏数独立筛选（分组未启用排序） ----------
     * 只请求当前页对应的列表接口：搜索页与收藏页各 1 次，用户页先取 id 再取条目共 2 次。列表条目含数值型 bookmarkCount，
     * 按条目 id 与页面卡片中的作品链接对应，低于设定值的卡片隐藏，隐藏约定见 setFavHidden。
     * 映射中找不到的卡片保持可见。校正每秒重算一次，以恢复被 pixiv 重绘清除的样式。 */

    function novelFilterThreshold() {
        if (!g_settings || g_settings.enableNovelSort) {
            return 0;
        }
        let supported = g_pageType == PageType.NovelSearch ||
            ((g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel) && getNovelSortSource() != null);
        if (!supported) {
            return 0;
        }
        let threshold = Number(g_settings.novelFavFilter);
        return threshold > 0 ? threshold : 0;
    }

    // 供排序与单页筛选共用。
    function findFilterGrid(isSearch) {
        if (!isSearch) {
            return findUserListNovelGrid();
        }
        let cols = $('[data-ga4-label="works_content"]').find('[class*="col-span"]');
        if (cols.length > 0) {
            return cols.first().parent();
        }
        let ul = $('section:first').find('ul:first');
        return ul.length === 0 ? null : ul;
    }

    function filterOnly(exclude) {
        if (!g_settings || g_settings.enableNovelSort || (!exclude && novelFilterThreshold() <= 0 && !(g_settings.novelFavMax > 0))) {
            return;
        }
        let isSearch = g_pageType == PageType.NovelSearch;
        let source = isSearch ? null : getNovelSortSource();
        if (!isSearch && !source) return;
        let keyWord = isSearch ? getKeyWord() : '';
        if (isSearch && keyWord.length == 0) {
            iLog.w('Novel bookmark count filter: key word not found, skipped.');
            return;
        }
        // 同一页面只保留一个筛选，重复启动时先停掉上一个。
        if (g_novelFavFilterStop) {
            g_novelFavFilterStop();
        }
        const settings = g_settings;
        settings.pageAiFilter = settings.novelAiFilter || settings.novelAiOnly;
        settings.pageFilterState = 'loading';
        let stopped = false;
        let timer = null;
        let counts = {};
        const excluded = new Map();
        settings.pageFilterMatches = new WeakMap();
        g_novelFavFilterStop = function () {
            stopped = true;
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
            clearFavHidden();
        };

        let reconcile = function () {
            let threshold = novelFilterThreshold();
            let grid = findFilterGrid(isSearch);
            if (stopped || !grid || grid.length === 0) {
                return;
            }
            // 只处理网格的直接子元素：用户页在网格之外还有其他小说链接。
            grid.children().each(function () {
                let m = ($(this).find('a[href*="/novel/show.php?id="]').first().attr('href') || '').match(/id=(\d+)/);
                let count = m ? counts[m[1]] : undefined;
                const match = m && excluded.get(m[1]);
                const below = (threshold > 0 && count !== undefined && count < threshold) ||
                    (settings.novelFavMax > 0 && count >= settings.novelFavMax);
                const hide = below || !!match;
                if (hide) settings.pageFilterMatches.set(this, { id: m[1], below, ...match });
                setFavHidden(this, hide);
            });
        };

        let begin = function () {
            let currentPage = getCurrentPage();
            let load = isSearch ? getNovelByPage(keyWord, currentPage, currentPage + 1) : collectUserListNovels(source, currentPage, 1);
            load.then(function (list) {
                if (stopped) {
                    return;
                }
                (list || []).forEach(function (n) {
                    if (n && n.id != null && exclude) excluded.set(String(n.id), exclude(n));
                    if (n && n.id != null && typeof n.bookmarkCount === 'number') {
                        counts[String(n.id)] = n.bookmarkCount;
                    }
                });
                iLog.i('Novel bookmark count filter: ' + Object.keys(counts).length + ' counts.');
                reconcile();
                settings.pageFilterState = 'ready';
                timer = setInterval(reconcile, 1000);
            }).catch(function (err) {
                if (!stopped) settings.pageFilterState = 'failed';
                iLog.w('Novel bookmark count filter: failed to load the list, no work is hidden: ' + err);
            });
        };

        // 网格由 pixiv 异步渲染，与 mainUserList 一致，每 500 毫秒轮询，至多 10 秒。
        let waited = 0;
        timer = setInterval(function () {
            let grid = findFilterGrid(isSearch);
            if (grid && grid.find('a[href*="/novel/show.php?id="]').length > 0) {
                clearInterval(timer);
                timer = null;
                begin();
                return;
            }
            waited += 500;
            if (waited >= 10000) {
                clearInterval(timer);
                timer = null;
                settings.pageFilterState = 'failed';
                iLog.w('No novel grid after 10s, bookmark count filter skipped.');
            }
        }, 500);
    }

    function main(waited = 0) {
        if (location.href !== startUrl || $('#pp-loading').length) return;
        const isSearch = g_pageType == PageType.NovelSearch;
        activeGrid = findFilterGrid(isSearch);
        if (!activeGrid?.find('a[href*="/novel/show.php?id="]').length) {
            if (waited < 10000) setTimeout(() => main(waited + 500), 500);
            else iLog.w('No novel grid after 10s, sorting skipped.');
            return;
        }
        $('#pp-sort-failure').remove();
        reachedEnd = false;
        const pages = Number(g_settings.novelPageCount);
        g_settings.novelPageCount = Number.isSafeInteger(pages) && pages > 0 ? pages : 3;
        if (g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel) {
            let source = getNovelSortSource();
            if (source == null) {
                iLog.w('Novel sorting is not supported on this page.');
                return;
            }
            mainUserList(source);
            return;
        }
        let keyWord = getKeyWord();
        if (keyWord.length == 0) {
            iLog.e('Parse key word error.');
            return;
        }
        let currentPage = getCurrentPage();

        if ($('.gtm-novel-searchpage-gs-toggle-button').attr('data-gtm-label') == 'off') {
            showLoading();
            $('.gtm-novel-searchpage-gs-toggle-button').parent().next().text();
            // 不常见，不要多语言了
            $('#pp-loading').find('#pp-progress').text('由于启用了 "' + $('.gtm-novel-searchpage-gs-toggle-button').parent().next().text() + '"，无法进行排序。');
            setTimeout(() => hideLoading(), 3000);
            return;
        }

        showLoading();
        SortControls.attachStop('novel');
        if (g_settings.bookmarkGroups) {
            groupNovels({kind: 'search'}, currentPage, false, keyWord).catch(restore);
            return;
        }
        getNovelByPage(keyWord, currentPage, currentPage + g_settings.novelPageCount).then(async function (list) {
            if (location.href !== startUrl) throw new Error('Page changed');
            const stats = { pageRange };
            await rearrangeNovel(sortNovel(list, false, stats), list.length, true);
            const ul = activeGrid;
            hideLoading();
            SortControls.showNovelCancel(ul, stats);
            changePageSelector();
            listnerToKeyBoard();
        }).catch(restore);
    }

    if (callback && callback.filterOnly) filterOnly(makePageExclusion(g_settings, true));
    else main();
}
/* ---------------------------------------- 收藏数独立筛选的隐藏约定 ---------------------------------------- */
// 排序和单页筛选共用标签、用户规则。作品列表的 tags 为字符串数组，插画详情为 tags.tags 对象数组。
// 每次启动仅编译一次。未取得标签或作者信息时，不根据缺失字段隐藏作品。
function makePageExclusion(settings, novel) {
    const pattern = novel ? settings.novelHideByTagRegex : settings.hideByTagRegex;
    let regex = null;
    if ((novel ? settings.novelHideByTag : settings.hideByTag) && String(pattern || '').trim()) {
        try {
            regex = new RegExp(pattern);
        } catch (err) {
            iLog.w('Invalid tag expression, ignoring tag filter.');
        }
    }
    const hideUsers = novel ? settings.novelHideByUser : settings.hideByUser;
    const ids = novel ? settings.novelHideByUserList : settings.hideByUserList;
    const users = new Set(hideUsers ? parseUserIds(ids) : []);
    const hideAi = novel ? settings.novelAiFilter : settings.aiFilter;
    const onlyAi = novel ? settings.novelAiOnly : settings.aiOnly;
    if (!regex && !users.size && !hideAi && !onlyAi) return null;
    return work => {
        // 各规则独立计数，同一作品可以同时命中标签和用户。
        const user = work.userId != null && users.has(String(work.userId));
        const tags = Array.isArray(work.tags) ? work.tags : work.tags?.tags;
        const tag = !!regex && Array.isArray(tags) &&
            regex.test(tags.map(t => typeof t === 'string' ? t : t?.tag).filter(Boolean).join(','));
        const ai = matchesAiExclusion(work.aiType, hideAi, onlyAi);
        return tag || user || ai ? { tag, user, ai } : null;
    };
}

// Pixiv 的 aiType 为 2 时表示 AI 生成，0 为未标注。仅显示 AI 时只保留明确标注的作品。
function matchesAiExclusion(aiType, hideAi, onlyAi) {
    const generated = Number(aiType) === 2;
    return hideAi ? generated : !!onlyAi && !generated;
}

// 未启用排序时，按收藏数、标签与作者及 AI 条件隐藏当前页卡片。插画漫画由 BookmarkCountBadge 驱动，小说由 PixivNS 驱动。
// 两者共用这里的隐藏约定：不删除节点（节点由 pixiv 的 React 管理，脚本其余代码也按节点索引卡片），
// 只对卡片根设置内联 display: none !important，并记录标记属性与原有的内联 display 值，取消隐藏时还原。
// 2026-10-19 在插画漫画搜索页与用户页、小说搜索页实测，该内联样式经 5 秒与滚动后仍在，见任务研究记录。
const FAV_HIDDEN_ATTR = 'data-pp-fav-hidden';
const FAV_PREV_DISPLAY_ATTR = 'data-pp-fav-prev-display';
// 隐藏状态是（作品，收藏数，设定值）的纯函数，调用方每次都按当前值重新计算再调用本函数，
// 因此页面重绘清除了内联样式时，下一轮调用会补回。状态未变化时不写 DOM。
function setFavHidden(el, hide) {
    let marked = el.hasAttribute(FAV_HIDDEN_ATTR);
    if (hide === marked) {
        if (hide && el.style.getPropertyValue('display') !== 'none') {
            el.style.setProperty('display', 'none', 'important');
        }
        return;
    }
    if (hide) {
        el.setAttribute(FAV_PREV_DISPLAY_ATTR, el.style.getPropertyValue('display'));
        el.setAttribute(FAV_HIDDEN_ATTR, '1');
        el.style.setProperty('display', 'none', 'important');
    } else {
        let prev = el.getAttribute(FAV_PREV_DISPLAY_ATTR) || '';
        el.removeAttribute(FAV_HIDDEN_ATTR);
        el.removeAttribute(FAV_PREV_DISPLAY_ATTR);
        if (prev) {
            el.style.setProperty('display', prev);
        } else {
            el.style.removeProperty('display');
        }
    }
}
// 还原页面上全部被隐藏的卡片，站内跳转与停止时调用。
function clearFavHidden() {
    $('[' + FAV_HIDDEN_ATTR + ']').each(function () {
        setFavHidden(this, false);
    });
}

/* ---------------------------------------- 收藏数徽章 ---------------------------------------- */
// 不依赖排序的收藏数徽章。以 processElementListCommon 打上的 illustId 与 pp-control 为锚点，
// 逐件请求 /ajax/illust/{id} 取收藏数注入缩略图左下角，结果按有效期缓存在 localStorage。
// 只在白名单页面启动。首页、排行榜、动态页为无限滚动且作品量大，按用户决定不适配。
//
// 本模块同时承担插画漫画的收藏数独立筛选：分组未启用排序且收藏数设定值大于 0 时，取到收藏数后把低于设定值的卡片隐藏。
// 因此职责是「提供收藏数，并据此显示徽章或隐藏卡片」。「显示收藏数徽章」关闭时，筛选激活仍会取数，但不注入徽章。
//
// 与设计文档的差异：未把预览中的 ProcessAutoLoad 提取为共享观察器，以免改动已验证的预览逻辑。
// 注入器自带轮询，预览开启时新卡片由预览的自动加载打上属性；预览关闭时由注入器自行调用
// ProcessPageElements。两者不会同时调用，因此不会争用 returnMap，预览的变更检测不受影响。
let BookmarkCountBadge = (function () {
    const CACHE_KEY = 'ppBookmarkCountCache';
    const CACHE_VERSION = 1;
    const CACHE_MAX = 5000;
    const CACHE_KEEP = 4000;
    const MAX_ATTEMPTS = 5;
    const MIN_CONCURRENCY = 4;
    const TICK_MS = 1500;
    let timer = null;
    // 内存缓存 { illustId: [bookmarkCount, epochSeconds] }。有效期为 0 时不读写 localStorage，
    // 但本页内仍用它避免同一作品重复请求。
    let cache = {};
    let cacheDirty = false;
    let queue = [];
    let pending = new Set();
    let failed = new Set();
    let active = 0;
    let concurrency = 64;
    let retryTimer = null;
    let ttlSeconds = 0;
    // 每次启动递增。站内跳转后丢弃上一个页面的在途结果，避免把旧页面的计数写到新页面。
    let runId = 0;
    // filterOn 为 false 或本页规则及判定结果。作者和标签信息不进入跨页收藏数缓存。
    let badgeOn = false;
    let filterOn = false;
    let rootWarned = false;

    function whitelisted() {
        return [PageType.Search, PageType.BookMarkNew, PageType.Discovery, PageType.Member,
            PageType.NewIllust, PageType.BookMarkArtwork, PageType.Artwork].indexOf(g_pageType) !== -1;
    }

    function loadCache() {
        cache = {};
        if (ttlSeconds <= 0) {
            return;
        }
        try {
            let data = JSON.parse(GetLocalStorage(CACHE_KEY) || 'null');
            // 结构版本不符直接丢弃重建，不为历史结构写兼容代码。
            if (!data || data.v !== CACHE_VERSION || typeof data.d !== 'object') {
                return;
            }
            let now = Date.now() / 1000;
            for (let id in data.d) {
                let entry = data.d[id];
                if (Array.isArray(entry) && now - entry[1] <= ttlSeconds) {
                    cache[id] = entry;
                }
            }
        } catch (e) {
            iLog.w('Bookmark count cache is unreadable, starting empty.');
        }
    }

    // 批量写回。一页上百件作品若逐件写入，会产生上百次序列化，明显拖慢页面。
    function flushCache() {
        if (!cacheDirty || ttlSeconds <= 0) {
            return;
        }
        let ids = Object.keys(cache);
        if (ids.length > CACHE_MAX) {
            ids.sort(function (a, b) { return cache[a][1] - cache[b][1]; });
            ids.slice(0, ids.length - CACHE_KEEP).forEach(function (id) { delete cache[id]; });
        }
        try {
            SetLocalStorage(CACHE_KEY, { v: CACHE_VERSION, d: cache });
            cacheDirty = false;
        } catch (e) {
            iLog.w('Cannot write bookmark count cache: ' + e);
        }
    }

    // 已有徽章：本注入器的 .pp-bc-badge，或排序路径重建卡片时写入内容的 .ppBookmarkCount。
    function hasBadge(control) {
        let c = $(control);
        return c.find('.pp-bc-badge').length > 0 ||
            c.find('.ppBookmarkCount').filter(function () { return $(this).text().trim().length > 0; }).length > 0;
    }

    // 当前页适用的收藏数设定值，不适用时返回 0。适用范围是有排序分组的三类页面（搜索页、用户页、收藏页），
    // 且分组未启用排序。关注页、发现页等页面上读到的 favFilter 是搜索页组的值，不得套用。
    function filterThreshold() {
        if (!g_settings || g_settings.enableSort) {
            return 0;
        }
        if ([PageType.Search, PageType.Member, PageType.BookMarkArtwork].indexOf(g_pageType) === -1) {
            return 0;
        }
        if (getIllustSortSource(location.href) == null) {
            return 0;
        }
        let threshold = Number(g_settings.favFilter);
        return threshold > 0 ? threshold : 0;
    }

    // 卡片根取网格容器的直接子元素中包含该控制元素的一个，不依赖标签名与生成的类名。
    // 2026-10-19 实测：搜索页为 div，用户页与收藏页为 li；取不到时回退到最近的 li，仍取不到则不隐藏。
    function cardRootOf(control) {
        let container = $(Pages[g_pageType].GetImageListContainer()).get(0);
        if (container) {
            let el = control;
            while (el && el.parentNode !== container) {
                el = el.parentNode;
            }
            if (el && el.nodeType === 1) {
                return el;
            }
        }
        let li = $(control).closest('li').get(0);
        if (!li && !rootWarned) {
            rootWarned = true;
            iLog.w('Bookmark count filter: card root not found on page type ' + g_pageType + ', cards are left visible.');
        }
        return li || null;
    }

    // 排序路径重建的卡片自带收藏数，且已按设定值筛选过，本模块不再处理。
    function isSortRebuilt(control) {
        return $(control).find('.ppBookmarkCount').filter(function () { return $(this).text().trim().length > 0; }).length > 0;
    }

    // 重建的卡片可能落在筛选已隐藏的卡片根里，不取消隐藏则排序结果整体不可见。
    function releaseSortRebuilt(control) {
        let hidden = control.closest('[' + FAV_HIDDEN_ATTR + ']');
        if (hidden) {
            setFavHidden(hidden, false);
        }
    }

    // 收藏数未知（尚未取得或取失败）的卡片保持可见，不当作 0。
    function applyFilterToControl(control) {
        let root = cardRootOf(control);
        if (!root) {
            return;
        }
        let threshold = filterThreshold();
        const id = $(control).attr('illustId');
        let entry = cache[id];
        let known = !!entry && typeof entry[0] === 'number';
        const excluded = filterOn.exclude && filterOn.decisions.get(id);
        const below = (threshold > 0 && known && entry[0] < threshold) ||
            (known && g_settings.favMax > 0 && entry[0] >= g_settings.favMax);
        const hide = below || !!excluded;
        if (hide) {
            if (!g_settings.pageFilterMatches) g_settings.pageFilterMatches = new WeakMap();
            g_settings.pageFilterMatches.set(root, { id, below, ...excluded });
        }
        setFavHidden(root, hide);
    }

    function applyFilterById(id) {
        if (!filterOn) {
            return;
        }
        $('.pp-control[illustId="' + id + '"]').each(function () {
            if (isSortRebuilt(this)) {
                releaseSortRebuilt(this);
            } else {
                applyFilterToControl(this);
            }
        });
    }

    // 对页面上全部已渲染的卡片重新计算隐藏状态，用于恢复被重绘清除的样式。
    function reconcileFilter() {
        if (!filterOn) {
            return;
        }
        $('.pp-control[illustId]').each(function () {
            if (isSortRebuilt(this)) {
                releaseSortRebuilt(this);
            } else {
                applyFilterToControl(this);
            }
        });
    }

    function inject(control, count) {
        // 仅做筛选而不显示徽章时，取到的收藏数只用于筛选。
        if (!badgeOn) {
            return;
        }
        if (hasBadge(control)) {
            $(control).addClass('pp-bc-done');
            return;
        }
        let img = $(control).find('img').first();
        // 缩略图尚未懒加载，下一轮再注入。
        if (img.length === 0) {
            return;
        }
        // 取 img 在控制元素范围内最近的可定位祖先。2026-09-30 实测七类页面均存在，
        // 找不到时才为 img 的父元素设置 position: relative，并记录日志以便排查布局。
        let anchor = null;
        let el = img.parent();
        while (el.length > 0) {
            if (getComputedStyle(el.get(0)).position !== 'static') {
                anchor = el;
                break;
            }
            if (el.is(control)) {
                break;
            }
            el = el.parent();
        }
        if (anchor == null) {
            anchor = img.parent();
            anchor.css('position', 'relative');
            iLog.i('Bookmark count badge: no positioned ancestor, set position: relative on page type ' + g_pageType + '.');
        }
        // 内层结构与样式与排序路径 clearAndUpdateWorks 生成的徽章一致，两者视觉上不可区分。
        anchor.append('<div class="pp-bc-badge" style="position: absolute; left: 0; bottom: 0; z-index: 1; pointer-events: none;">' +
            '<div style="margin-bottom: 6px; margin-left: 2px;"><div style="color: rgb(7, 95, 166);font-weight: bold;font-size: 13px;line-height: 1;padding: 3px 6px;border-radius: 3px;background: rgb(204, 236, 255);">❤️' +
            count + '</div></div></div>');
        $(control).addClass('pp-bc-done');
    }

    function injectAll(id, count) {
        $('.pp-control[illustId="' + id + '"]').not('.pp-bc-done').each(function () {
            inject(this, count);
        });
    }

    function pump() {
        while (active < concurrency && queue.length > 0) {
            const wait = detailCooldown.remaining();
            if (wait > 0) {
                if (retryTimer === null) {
                    retryTimer = setTimeout(function () {
                        retryTimer = null;
                        pump();
                    }, Math.min(wait, SORT_COOLDOWN_WAIT_CAP_MS));
                }
                return;
            }
            let item = queue.shift();
            let reqRun = runId;
            active++;
            const fallback = 800 * Math.pow(2, item.attempt - 1) + Math.floor(Math.random() * 300);
            detailCooldown.request('/ajax/illust/' + item.id, fallback, false, () => reqRun === runId).then(function (json) {
                if (reqRun !== runId) {
                    return;
                }
                if (!json || json.error || !json.body) {
                    throw { retry: false, status: 'api error' };
                }
                if (filterOn.exclude) filterOn.decisions.set(item.id, filterOn.exclude(json.body));
                let count = json.body.bookmarkCount;
                if (Number.isFinite(count)) {
                    cache[item.id] = [count, Math.floor(Date.now() / 1000)];
                    cacheDirty = true;
                    injectAll(item.id, count);
                } else {
                    failed.add(item.id);
                }
                pending.delete(item.id);
                applyFilterById(item.id);
            }).catch(function (err) {
                if (reqRun !== runId) {
                    return;
                }
                // 连接被关闭时 fetch 以 TypeError reject，与 429 同属可恢复的瞬时故障。
                const retry = err instanceof TypeError || err.status === 429 || err.status >= 500;
                const delay = sortRetryDelay(err.retryAfter, fallback);
                if (retry && !err.cooldownMs && delay <= SORT_COOLDOWN_WAIT_CAP_MS && item.attempt < MAX_ATTEMPTS) {
                    if (err.status === 429) {
                        concurrency = Math.max(MIN_CONCURRENCY, Math.floor(concurrency / 2));
                    } else {
                        detailCooldown.backoff(delay);
                    }
                    item.attempt++;
                    queue.push(item);
                    return;
                }
                // 失败不注入、不写缓存，也不当作 0 写入，否则失败结果会被有效期锁定。
                // 记入 failed，本页内不再重试，避免每一轮都重新入队。
                pending.delete(item.id);
                failed.add(item.id);
                iLog.w('Bookmark count badge: failed to fetch ' + item.id + ' (' + ((err && err.status) || err) + ').');
            }).finally(function () {
                if (reqRun !== runId) {
                    return;
                }
                active--;
                if (queue.length === 0 && active === 0) {
                    flushCache();
                }
                pump();
            });
        }
    }

    function tick() {
        if (!Pages[g_pageType]) {
            return;
        }
        // 排序进行中列表被隐藏且即将重建，跳过以免与排序的请求争抢并发。
        if (!g_sortComplete) {
            return;
        }
        // 预览关闭时没有 ProcessAutoLoad 为自动加载的新卡片打属性，由注入器自行处理。
        if (!g_settings.enablePreview && Pages[g_pageType].HasAutoLoad) {
            Pages[g_pageType].ProcessPageElements();
        }
        const controls = $('.pp-control[illustId]');
        (filterOn.exclude ? controls : controls.not('.pp-bc-done')).each(function () {
            let id = $(this).attr('illustId');
            if (!id || id === '0' || failed.has(id)) {
                return;
            }
            const needDetails = filterOn.exclude && !filterOn.decisions.has(id);
            if (hasBadge(this)) {
                $(this).addClass('pp-bc-done');
                if (!needDetails || isSortRebuilt(this)) return;
            } else if (cache[id]) {
                inject(this, cache[id][0]);
                if (!needDetails) return;
            }
            if (!pending.has(id)) {
                pending.add(id);
                queue.push({ id: id, attempt: 1 });
            }
        });
        // 徽章关闭时没有卡片会被标记完成，上面的循环每轮遍历全部卡片，一页至多 60 件，开销可忽略。
        if (filterOn) g_settings.pageFilterState = pending.size ? 'loading' : failed.size ? 'failed' : 'ready';
        reconcileFilter();
        pump();
    }

    function stop() {
        runId++;
        clearFavHidden();
        badgeOn = false;
        filterOn = false;
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
        flushCache();
        queue = [];
        pending = new Set();
        failed = new Set();
        active = 0;
        clearTimeout(retryTimer);
        retryTimer = null;
    }

    function start() {
        stop();
        if (!g_settings || g_settings.bookmarkGroups) {
            return;
        }
        badgeOn = !!g_settings.enableBookmarkCountBadge && whitelisted();
        const supported = !g_settings.enableSort &&
            [PageType.Search, PageType.Member, PageType.BookMarkArtwork].includes(g_pageType) &&
            getIllustSortSource(location.href) != null;
        const exclude = supported && makePageExclusion(g_settings, false);
        const hasFilters = supported && (filterThreshold() > 0 || g_settings.favMax > 0 || exclude);
        filterOn = hasFilters ? { exclude, decisions: new Map() } : false;
        if (!badgeOn && !filterOn) {
            return;
        }
        if (filterOn) {
            g_settings.pageAiFilter = g_settings.aiFilter || g_settings.aiOnly;
            iLog.i('Current-page filters: bookmarks [' + filterThreshold() + ', ' + (g_settings.favMax || '∞') + '), other conditions ' + !!exclude + '.');
        }
        ttlSeconds = g_settings.bookmarkCountCacheHours * 3600;
        concurrency = g_maxXhr > 0 ? Math.min(64, g_maxXhr) : 64;
        loadCache();
        timer = setInterval(tick, TICK_MS);
        tick();
    }

    return { start: start, stop: stop };
})();
// 当前地址的小说排序数据来源，不支持的地址返回 null。用户页只支持 /users/{id}/novels 本身，
// 带标签的子路径需要另一个接口取数，不在此处理。
function getNovelSortSource() {
    let p = parseUserPagePath(location.href);
    if (!p) {
        return null;
    }
    if (g_pageType == PageType.BookMarkNovel) {
        let params = new URLSearchParams(location.search);
        return {
            kind: 'bookmark',
            userId: p.userId,
            rest: params.get('rest') === 'hide' ? 'hide' : 'show',
            order: params.get('order') || 'desc',
            mode: params.get('mode') || 'all',
            tag: p.segs.length > 2 ? decodeURIComponent(p.segs.slice(2).join('/')) : ''
        };
    }
    if (g_pageType == PageType.MemberNovel && p.segs.length === 1) {
        return { kind: 'user', userId: p.userId };
    }
    return null;
}

// 小说网格：含小说链接的 li 最多的 ul。不依赖 styled-components 生成的类名。
function findUserListNovelGrid() {
    let best = null;
    let bestCount = 0;
    $('ul').each(function (i, ul) {
        let count = $(ul).children('li').filter(function () {
            return $(this).find('a[href*="/novel/show.php?id="]').length > 0;
        }).length;
        if (count > bestCount) {
            best = ul;
            bestCount = count;
        }
    });
    return best ? $(best) : null;
}

function artworkSorter(works, settings, isOwnBookmarkPage, following) {
    // 筛选已关注画师作品
    async function filterByUser() {
        if (!settings.hideFollowed || !works.length) return;
        const members = new Set((await following()).map(String));
        const count = works.length;
        works = works.filter(work => !members.has(String(work.userId)));
        iLog.i((count - works.length) + ' works were hide by followed user.');
    }

    // 排序和筛选
    // sortType: 0：收藏（喜欢）；1：点赞；2：查看
    // 首次重建时统计完整批次。切换排序方式只重排保留的作品，不能再筛一次或覆盖原统计。
    let sortedStats;
    let filterAndSort = async function (sortType = 0) {
        if (!sortedStats) {
            const exclude = makePageExclusion(settings, false);
            const stats = { input: works.length, below: 0, tags: 0, users: 0, ai: 0, primary: 0,
                ignoreFavorite: isOwnBookmarkPage, unavailable: 0 };
            const less = settings.hideCountLessThan;
            const more = settings.hideCountMoreThan;
            works = works.filter(work => {
                const count = work.bookmarkCount;
                const outside = !work.bookmarkCountUnavailable && Number.isFinite(count) &&
                    (count < settings.favFilter || (settings.favMax > 0 && count >= settings.favMax));
                const match = exclude && exclude(work);
                if (work.bookmarkCountUnavailable) stats.unavailable++;
                if (outside) stats.below++;
                if (match?.tag) stats.tags++;
                if (match?.user) stats.users++;
                if (match?.ai) stats.ai++;
                if (outside || match) {
                    stats.primary++;
                    return false;
                }
                if (settings.hideFavorite && work.bookmarkData && !isOwnBookmarkPage) return false;
                const pages = work.pageCount || 1;
                return !(less >= 0 && more >= 0 && ((less > 0 && pages < less) || (more > 0 && pages > more)));
            });
            await filterByUser();
            stats.total = stats.input - works.length;
            sortedStats = stats;
            iLog.i(stats.below + ' works were hide by bookmark count.');
            iLog.i(stats.tags + ' works were hide by tag.');
            iLog.i(stats.users + ' works were hide by user.');
            iLog.i('Artwork sort complete: ' + works.length + '/' + stats.input);
            if (stats.unavailable) iLog.w(stats.unavailable + ' works excluded from the bookmark count filter.');
        }
        sortedStats.sortType = sortType;
        const metric = ['bookmarkCount', 'likeCount', 'viewCount'][sortType];
        if (sortType !== -1) works.sort((a, b) => (b[metric] || 0) - (a[metric] || 0));
        iLog.i('Sort complete.');
    };

    return async function sort(order) {
        await filterAndSort(order);
        return { rows: works, stats: sortedStats };
    };
}

function groupAccount() {
    const id = typeof dataLayer === 'undefined' ? null : dataLayer?.[0]?.user_id;
    return id ? String(id) : '';
}

// 只保留匿名详情返回的收藏数。成员、可见性和个人收藏状态始终来自列表。
function groupCountCache() {
    const account = groupAccount();
    const hours = Math.min(g_settings.groupCacheHours, g_settings.bookmarkCountCacheHours);
    if (!account || !(hours > 0) || ![1, 24].includes(g_settings.groupCacheHours)) return null;
    const ttl = hours * 3600000;
    const key = 'pp-group-counts-v1:' + account;
    const updates = new Map();
    let timer;
    function read() {
        const entries = new Map();
        try {
            const stored = JSON.parse(localStorage.getItem(key) || '[]');
            const now = Date.now();
            if (Array.isArray(stored)) {
                for (const row of stored) {
                    if (!Array.isArray(row)) continue;
                    const [id, count, time] = row;
                    if (typeof id === 'string' && Number.isSafeInteger(count) && count >= 0 &&
                        Number.isSafeInteger(time) && time <= now && now - time < ttl) {
                        entries.set(id, row);
                    }
                }
            }
        } catch (error) {
            iLog.w('Cannot read grouped bookmark counts.');
        }
        return entries;
    }
    function flush() {
        timer = null;
        if (!updates.size || groupAccount() !== account) return;
        const entries = read();
        for (const [id, row] of updates) {
            if (!entries.has(id) || entries.get(id)[2] <= row[2]) entries.set(id, row);
        }
        updates.clear();
        const latest = Array.from(entries.values()).sort((a, b) => b[2] - a[2]).slice(0, 6000);
        try {
            localStorage.setItem(key, JSON.stringify(latest));
        } catch (error) {
            iLog.w('Cannot persist grouped bookmark counts.');
        }
    }
    function save(id, count) {
        if (!Number.isSafeInteger(count) || count < 0 || groupAccount() !== account) return;
        updates.set(id, [id, count, Date.now()]);
        if (!timer) timer = setTimeout(() => {
            if (typeof navigator !== 'undefined' && navigator.locks) {
                navigator.locks.request(key, flush).catch(flush);
            } else flush();
        }, 500);
    }
    return { read, save, ttl };
}

function groupLabels() {
    const rows = [
        ['收藏分组','取消分组并返回普通列表','未收藏','已收藏','原顺序','上一批','下一批','该组暂无作品','加载失败，点击重试','按收藏数排序','加载中…','放弃尚未应用的更改并继续？'],
        ['Group by bookmark','Return to the ungrouped list','Not bookmarked','Bookmarked','Original order','Previous','Next','No works in this group','Failed · Retry','By bookmarks','Loading…','Discard unapplied changes?'],
        ['По закладкам','Вернуться к общему списку','Без закладки','В закладках','Исходный порядок','Назад','Далее','Нет работ','Ошибка · Повторить','По закладкам','Загрузка…','Отменить несохранённые изменения?'],
        ['ブックマークで分類','分類を解除して通常の一覧に戻る','未ブックマーク','ブックマーク済み','元の順序','前へ','次へ','作品がありません','取得失敗・再試行','ブックマーク数順','読み込み中…','未適用の変更を破棄しますか？'],
    ];
    const [enable, disable, unsaved, saved, original, prev, next, empty, retry, bookmarks, loading, discard] = rows[g_language] || rows[1];
    const messages = [
        ['作品 %1 不在本组当前的查询范围内。请检查页数和起始页，再点击“更新结果”。', '本组的筛选条件隐藏了作品 %1。'],
        ['Work %1 is outside this group’s results. Check the page range and update the results.', 'This group’s filters hide work %1.'],
        ['Работа %1 вне выборки этой группы. Проверьте диапазон страниц и обновите результаты.', 'Фильтры этой группы скрыли работу %1.'],
        ['作品 %1 はこのグループの取得範囲外です。ページ範囲を確認して結果を更新してください。', '作品 %1 はこのグループのフィルターで非表示になっています。'],
    ];
    const [outsideRange, filtered] = messages[g_language] || messages[1];
    const preloadText = [
        ['预加载下一批','切换标签页后继续加载本页','列表','详情','预排序中','已就绪','已暂停','等待当前操作','限流，稍后重试','预加载失败，点击重试','已到末页','含缓存数据','按最新数据重新查询'],
        ['Preload next batch','Continue loading this page in the background','Pages','Details','Sorting','Ready','Paused','Waiting for current work','Rate limited, retry later','Preload failed, retry','Last page','Cached data','Refresh with latest data'],
        ['Загрузить следующую группу','Продолжить загрузку в фоне','Страницы','Данные','Сортировка','Готово','Пауза','Ожидание','Лимит запросов','Повторить загрузку','Последняя страница','Данные из кеша','Обновить данные'],
        ['次の範囲を先読み','タブを離れても読み込む','ページ','詳細','並べ替え中','準備完了','一時停止','処理待ち','アクセス制限中','先読み失敗、再試行','最終ページ','キャッシュ使用','最新情報を再取得'],
    ];
    const [preload, away, list, detail, sorting, ready, paused, waiting, limited, retryPreload, end, cached, refresh] =
        preloadText[g_language] || preloadText[1];
    return { enable, disable, unsaved, saved, original, prev, next, empty, retry, bookmarks, loading, discard,
        outsideRange, filtered, preload, away, list, detail, sorting, ready, paused, waiting, limited, retryPreload, end, cached, refresh };
}

function bookmarkGroupKey(content, page) {
    return 'pp-bookmark-groups-' + content + '-' + page;
}

function groupingEnabled(content, page) {
    try { return localStorage.getItem(bookmarkGroupKey(content, page)) === '1'; }
    catch (err) { return false; }
}

function groupNeedsCounts(profile, order) {
    return order !== -1 || profile.favFilter > 0 || profile.favMax > 0;
}

// 按原始页与年龄条件共享列表，失败后可重试。按作品 ID 去重，保留已补充的数值。
function bookmarkGroupSource(fetchPage, ownBookmarks) {
    const pages = new Map();
    const records = new Map();
    async function load(first, count, mode, progress, task) {
        const rows = new Map();
        // 强制刷新先单独取数。全部完成后再替换共享列表，失败时仍可对原结果翻页。
        const requests = task.force ? new Map() : pages;
        let pageRange = null;
        let end = false;
        let last = first;
        for (let offset = 0; offset < count; offset++) {
            last = first + offset;
            const key = mode + '/' + last;
            if (!requests.has(key)) await task.checkpoint('list');
            if (!requests.has(key)) {
                progress(offset, count, 'list');
                const request = fetchPage(last, mode, task).catch(error => {
                    if (requests.get(key) === request) requests.delete(key);
                    throw error;
                });
                requests.set(key, request);
            }
            const request = requests.get(key);
            const result = await request;
            if (requests.get(key) !== request) throw new Error('Group list refreshed');
            if (!pageRange && result.pageRange) pageRange = { ...result.pageRange, first };
            for (const work of result.rows) {
                if (!work?.id || work.isMasked) continue;
                const id = String(work.id);
                const previous = records.get(id);
                if (task.force && previous?.ppBookmarkChanged) {
                    work.bookmarkData = previous.bookmarkData;
                    work.ppBookmarkChanged = true;
                }
                if (!task.force && !previous) records.set(id, work);
                rows.set(id, task.force ? work : records.get(id));
            }
            end = result.end || !result.rows.length;
            progress(offset + 1, end ? offset + 1 : count, 'list');
            if (end) break;
        }
        function commit() {
            if (!task.force) return;
            for (const [key, request] of requests) pages.set(key, request);
            for (const [id, work] of rows) records.set(id, work);
            task.commitProfile?.();
        }
        return { works: [...rows.values()], end, last, pageRange, commit };
    }
    function select(works, saved) {
        return works.filter(work => {
            if (ownBookmarks && !work.ppBookmarkChanged) return saved;
            return !!work.bookmarkData === saved;
        });
    }
    return { load, select, records };
}

async function loadGroupDetails(rows, fetchDetail, concurrency, progress, order, task, cache) {
    const metric = ['bookmarkCount', 'likeCount', 'viewCount'][order] || 'bookmarkCount';
    const history = cache && !task.force && metric === 'bookmarkCount' ? cache.read() : null;
    const { favFilter, favMax } = task.target.profile;
    for (const work of rows) {
        if (cache && work.ppFetchedAt && (work.ppFetchedAt > Date.now() || Date.now() - work.ppFetchedAt >= cache.ttl)) {
            delete work.bookmarkCount;
            delete work.ppFetchedAt;
        }
        if (work.ppCachedAt) {
            delete work.bookmarkCount;
            delete work.ppCachedAt;
        }
        if (!history || work.ppBookmarkChanged || Number.isFinite(work.bookmarkCount)) continue;
        const entry = history.get(String(work.id));
        if (!entry) continue;
        const [, count, time] = entry;
        if ((favFilter > 0 && Math.abs(count - favFilter) <= 9) || (favMax > 0 && Math.abs(count - favMax) <= 9)) continue;
        work.bookmarkCount = count;
        work.ppCachedAt = time;
        task.oldest = Math.min(task.oldest, time);
        task.cached++;
    }
    const missing = rows.filter(row => !Number.isFinite(row.bookmarkCount) || !Number.isFinite(row[metric]));
    let completed = rows.length - missing.length;
    progress(completed, rows.length, 'detail');
    for (let i = 0; i < missing.length; ) {
        await task.checkpoint('detail');
        const limit = task.background ? Math.min(4, concurrency()) : concurrency();
        const batch = missing.slice(i, i + limit);
        let failure;
        await Promise.all(batch.map(async work => {
            try {
                const json = await fetchDetail(work.id, task);
                const body = json?.body;
                if (json?.error || !Number.isFinite(body?.bookmarkCount) || !Number.isFinite(body[metric])) {
                    throw new Error('Missing ' + metric);
                }
                for (const field of ['bookmarkCount', 'likeCount', 'viewCount']) {
                    if (Number.isFinite(body[field])) work[field] = body[field];
                }
                work.bookmarkCountUnavailable = false;
                work.ppFetchedAt = Date.now();
                completed++;
            } catch (err) {
                failure = err;
            }
        }));
        i += batch.length;
        progress(completed, rows.length, 'detail');
        if (failure) throw failure;
        if (task.background === 'manual') task.background = true;
    }
    return missing.length;
}

function bookmarkGroupProfile(content, page, saved, base) {
    const novel = content === 'novel';
    const profile = { ...base, hideFavorite: false, novelHideFavorite: false };
    const key = bookmarkGroupKey(content, page) + (saved ? '-saved' : '-new');
    const field = suffix => novel ? 'novel' + suffix : suffix[0].toLowerCase() + suffix.slice(1);
    const names = ['PageCount','FavFilter','FavMax','HideByTag','HideByTagRegex','HideByUser','HideByUserList','AiFilter','AiOnly'];
    if (saved) {
        for (const name of ['FavFilter','FavMax','HideByTag','HideByUser','AiFilter','AiOnly']) {
            profile[field(name)] = name.startsWith('Fav') ? 0 : false;
        }
    }
    let order = saved ? -1 : (novel ? 0 : g_settings.resumeSortType || 0);
    try {
        const prior = JSON.parse(localStorage.getItem(key) || 'null');
        if (prior) {
            if ((novel ? [-1, 0] : [-1, 0, 1, 2]).includes(prior.order)) order = prior.order;
            for (const name of names) {
                const value = prior[field(name)];
                if (['PageCount','FavFilter','FavMax'].includes(name)) {
                    if (Number.isSafeInteger(value) && value >= 0) profile[field(name)] = value;
                } else if (['HideByTagRegex','HideByUserList'].includes(name)) {
                    if (typeof value === 'string') profile[field(name)] = value;
                } else if (typeof value === 'boolean') profile[field(name)] = value;
            }
        }
    } catch (err) { iLog.w('Cannot read bookmark group preferences.'); }
    const userList = field('HideByUserList');
    profile[userList] = formatUserIds(profile[userList]);
    if (!Number.isSafeInteger(profile[field('PageCount')]) || profile[field('PageCount')] < 1) profile[field('PageCount')] = 3;
    function edit(current, values) {
        const next = { ...current };
        for (const name of names) {
            if (!(name in values)) continue;
            next[field(name)] = ['PageCount','FavFilter','FavMax'].includes(name) ? Number(values[name]) : values[name];
        }
        return next;
    }
    function serialize(current, order) {
        const data = { order };
        for (const name of names) data[field(name)] = current[field(name)];
        return JSON.stringify(data);
    }
    function save(current, order) {
        try { localStorage.setItem(key, serialize(current, order)); }
        catch (err) { iLog.w('Cannot persist bookmark group preferences.'); }
    }
    return { profile, order, key, edit, serialize, save, pageKey: field('PageCount') };
}

// 两组偏好都写入成功后再启用分组。空间不足时还原已写入的项，允许直接重试。
function saveGrouping(content, page, enabled, changes = []) {
    const previous = [];
    try {
        for (const [key, value] of changes) {
            const original = localStorage.getItem(key);
            localStorage.setItem(key, value);
            previous.push([key, original]);
        }
        localStorage.setItem(bookmarkGroupKey(content, page), enabled ? '1' : '0');
        return true;
    } catch (error) {
        for (const [key, original] of previous.reverse()) {
            if (original === null) localStorage.removeItem(key);
            else localStorage.setItem(key, original);
        }
        iLog.w('Cannot save bookmark grouping: ' + error);
        return false;
    }
}

function groupButton(text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.className = 'pp-group-button';
    button.addEventListener('click', action);
    return button;
}

// 分组只读自己的页范围。年龄作为分组筛选时只改请求，避免刷新另一组。
function groupListUrl(url, mode) {
    const target = new URL(url, location.origin);
    target.searchParams.set('mode', mode);
    return target.href;
}

function groupLookup(content, src, fetchSearch, pageUrl) {
    const novel = content === 'novel';
    const size = worksPerPage(content, src.kind === 'search' ? 'Search' : 'Member');
    let profileIds;
    return async function fetchGroupPage(page, mode, task) {
        if (location.href !== pageUrl) throw new Error('Page changed');
        if (src.kind === 'search') {
            const json = await fetchPixivListJson(groupListUrl(fetchSearch(page), mode), task.background);
            const list = novel ? json.body.novel : json.body.illustManga || json.body.manga || json.body.illust;
            if (!Array.isArray(list?.data)) throw new Error('Invalid search list');
            const pageRange = searchPageRange(content, page, list);
            return { rows: list.data, end: !!pageRange && page >= pageRange.lastPage, pageRange };
        }
        const root = '/ajax/user/' + src.userId;
        const lang = (document.documentElement.lang || 'zh').split('-')[0];
        const offset = (page - 1) * size;
        if (src.kind === 'user') {
            let ids = task.force ? task.profileIds : profileIds;
            if (!ids) {
                const { body } = await fetchPixivListJson(root + '/profile/all?lang=' + lang, task.background);
                const categories = novel ? ['novels'] : src.categories;
                ids = categories.flatMap(key => Object.keys(body[key] || {})).sort((a,b) => Number(b) - Number(a));
                if (task.force) {
                    task.profileIds = ids;
                    task.commitProfile = () => { profileIds = ids; };
                } else profileIds = ids;
                await task.checkpoint('list');
            }
            const pageRange = listPageRange(page, ids.length, size);
            const batch = ids.slice(offset, offset + size);
            if (!batch.length) return { rows: [], end: true, pageRange };
            const params = new URLSearchParams({lang});
            for (const id of batch) params.append('ids[]', id);
            if (!novel) {
                params.set('work_category','illustManga');
                params.set('is_first_page','0');
            }
            if (location.href !== pageUrl) throw new Error('Page changed');
            const { body } = await fetchPixivListJson(root + '/profile/' + (novel ? 'novels' : 'illusts') + '?' + params, task.background);
            if (!body.works) throw new Error('Invalid profile list');
            return { rows: batch.map(id => body.works[id]).filter(Boolean), end: offset + size >= ids.length, pageRange };
        }
        const params = new URLSearchParams({offset, limit: size, lang, tag: src.tag || ''});
        let endpoint;
        if (src.kind === 'userTag') {
            endpoint = src.endpoint + '/tag';
            params.set('sensitiveFilterMode', 'userSetting');
        } else {
            endpoint = (novel ? 'novels' : 'illusts') + '/bookmarks';
            params.set('rest', src.rest);
            params.set('order', src.order);
            params.set('mode', src.mode);
        }
        const { body } = await fetchPixivListJson(root + '/' + endpoint + '?' + params, task.background);
        if (!Array.isArray(body.works)) throw new Error('Invalid list');
        return { rows: body.works, end: offset + size >= body.total, pageRange: listPageRange(page, body.total, size) };
    };
}

function groupedContent(settings) {
    const novel = [PageType.NovelSearch, PageType.MemberNovel, PageType.BookMarkNovel].includes(g_pageType);
    if (novel ? g_pageType !== PageType.NovelSearch && !getNovelSortSource() : !getIllustSortSource(location.href)) return;
    const content = novel ? 'novel' : 'illust';
    if (!groupingEnabled(content, getSortProfilePage(content))) return;
    settings.bookmarkGroups = true;
    if (novel) settings.enableNovelSort = true;
    else settings.enableSort = true;
}

function mountGroupJumps(host, labels) {
    const nav = document.createElement('div');
    nav.id = 'pp-group-jumps';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', labels.enable);
    for (const [name, arrow, text] of [['new', '↑', labels.unsaved], ['saved', '↓', labels.saved]]) {
        const target = host.querySelector('[data-group="' + name + '"]');
        target.id = 'pp-group-' + name;
        const label = text + (g_language === 0 ? '区' : '');
        const jump = groupButton(arrow + ' ' + label, () => {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
            target.querySelector('h3').focus({ preventScroll: true });
        });
        jump.setAttribute('aria-controls', target.id);
        jump.title = g_language === 0 ? '跳转到' + label : label;
        nav.appendChild(jump);
    }
    document.body.appendChild(nav);
}

function installGroupStyle() {
    if (document.getElementById('pp-group-style')) return;
    const style = document.createElement('style');
    style.id = 'pp-group-style';
    style.textContent = [
        '#pp-bookmark-groups{box-sizing:border-box;min-width:0;width:100%;color:var(--charcoal-text1)}',
        '.pp-bookmark-group{scroll-margin-top:90px;margin:0 auto 28px;min-width:0}',
        '.pp-bookmark-group+.pp-bookmark-group{border-top:2px solid var(--charcoal-text3);padding-top:22px}',
        '.pp-bookmark-group h3{font-size:19px;line-height:1.4;margin:0 0 12px;color:var(--charcoal-text1)}',
        '.pp-group-controls{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;color:var(--charcoal-text1);margin-bottom:12px}',
        '.pp-group-controls [data-pp-control="pp-sort-pages"]{margin-left:0!important}',
        '.pp-group-button{border:1px solid var(--charcoal-text3);background:var(--charcoal-surface1);color:var(--charcoal-text1);padding:8px 12px;font:inherit;cursor:pointer;border-radius:6px;white-space:nowrap}',
        '.pp-group-button:hover{border-color:#007460}',
        '.pp-group-button[aria-pressed=true]{background:#007460;color:white;border-color:#007460}',
        '.pp-group-button:disabled{opacity:.55;cursor:default}',
        '.pp-bookmark-group[aria-busy=true] .pp-group-controls{opacity:.65}',
        '.pp-group-note:not(:empty){padding:14px 0;color:var(--charcoal-text1)}',
        '.pp-preload{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0 14px;color:var(--charcoal-text1);font-size:14px}',
        '.pp-preload label{display:flex;align-items:center;gap:5px;cursor:pointer}',
        '.pp-preload input,.pp-preload progress{accent-color:#007460}',
        '.pp-preload progress{width:clamp(90px,15vw,180px);height:10px}',
        '.pp-preload-status{font-variant-numeric:tabular-nums}',
        '.pp-group-grid.pp-sorted-grid>li{display:list-item!important}',
        '#pp-group-jumps{position:fixed;bottom:48px;right:18px;z-index:10000;display:flex;flex-direction:column;gap:5px}',
        '#pp-group-jumps button{border-radius:18px;background:#262932;color:#fff;border:1px solid #767985;box-shadow:0 2px 5px #0003;font-weight:600;font-size:13px;min-height:34px}',
        '#pp-group-jumps button:hover,#pp-group-jumps button:focus-visible{background:#007460}',
        '@media(max-height:440px){#pp-group-jumps{bottom:6px;flex-direction:row}}',
    ].join('');
    document.head.appendChild(style);
}

// 两套面板按组提交。仅在新卡片准备好后替换当前组，另一组的 DOM 和输入均保留。
async function mountBookmarkGroups(options) {
    const { content, grid, source, render, startPage, prepare } = options;
    const page = getSortProfilePage(content);
    const labels = groupLabels();
    const T = Texts[g_language];
    installGroupStyle();
    const url = location.href;
    const host = document.createElement('div');
    host.id = 'pp-bookmark-groups';
    const panels = [];
    const pendingBookmarks = new Set();
    const away = document.createElement('input');
    away.type = 'checkbox';
    away.className = 'pp-preload-away';
    const awayLabel = document.createElement('label');
    awayLabel.append(away, labels.away);
    let activePanel = null;
    let foreground = 0;
    let initialized = false;
    const owner = groupAccount();
    const initialMode = new URL(url).searchParams.get('mode') || 'all';
    const base = readSortProfile(content, page);
    let mounted = false;
    const current = () => location.href === url && grid.isConnected && (!mounted || host.isConnected) && owner === groupAccount();
    // 分组开关属于整页。重建任一面板时也要保留尚未提交的选择。
    let grouped = true;
    function setGrouping(checked) {
        grouped = checked;
        $(host).find('[data-pp-control="pp-toggle-groups"]').prop('checked', checked).trigger('pp-sync-groups');
    }
    function ungroup() {
        if (!current() || grouped) return;
        if (panels.some(item => item.dirty()) && !window.confirm(labels.discard)) return;
        if (!saveGrouping(content, page, false)) return false;
        location.reload();
    }
    function panel(saved) {
        const preferences = bookmarkGroupProfile(content, page, saved, base);
        const root = document.createElement('div');
        root.className = 'pp-bookmark-group';
        root.dataset.group = saved ? 'saved' : 'new';
        root.classList.add('mx-auto', '[width:calc(var(--columns)*80px+(var(--columns)-1)*24px)]', 'box-border');
        const heading = document.createElement('h3');
        heading.tabIndex = -1;
        heading.textContent = saved ? labels.saved : labels.unsaved;
        const controls = document.createElement('div');
        controls.className = 'pp-group-controls';
        const contentGrid = grid.cloneNode(false);
        contentGrid.removeAttribute('id');
        contentGrid.style.removeProperty('display');
        contentGrid.classList.add('pp-group-grid');
        if (content === 'illust') contentGrid.classList.add('pp-sorted-grid');
        const notice = document.createElement('div');
        notice.className = 'pp-group-note';
        notice.setAttribute('role','status');
        const preloadBar = document.createElement('div');
        preloadBar.className = 'pp-preload';
        const toggle = document.createElement('input');
        toggle.type = 'checkbox';
        toggle.className = 'pp-preload-toggle';
        toggle.disabled = true;
        const toggleLabel = document.createElement('label');
        toggleLabel.append(toggle, labels.preload);
        const meter = document.createElement('progress');
        meter.setAttribute('aria-label', labels.preload);
        meter.hidden = true;
        const status = document.createElement('span');
        status.className = 'pp-preload-status';
        status.setAttribute('role','status');
        const retry = groupButton(labels.retryPreload, () => startPreload(true));
        retry.hidden = true;
        const cacheInfo = document.createElement('span');
        const refresh = groupButton(labels.refresh, () => run(state, true, true));
        refresh.hidden = true;
        preloadBar.append(toggleLabel);
        if (!saved) preloadBar.append(awayLabel);
        preloadBar.append(meter, status, retry, cacheInfo, refresh);
        root.append(heading, controls, preloadBar, notice, contentGrid);
        host.appendChild(root);
        let state = { profile: preferences.profile, order: preferences.order, first: startPage, mode: initialMode };
        let running = false;
        let dirty = false;
        let stale = false;
        const unshown = new Set();
        let prepared = null;
        let lastPage = false;
        const panelControl = { stop, wake: () => prepared?.wake?.() };
        toggle.addEventListener('change', () => {
            if (!toggle.checked) return stop();
            activePanel?.stop();
            activePanel = panelControl;
            startPreload();
        });
        function stop() {
            if (activePanel === panelControl) activePanel = null;
            toggle.checked = false;
            const cancelled = prepared;
            prepared = null;
            cancelled?.wake?.();
            meter.hidden = retry.hidden = true;
            status.textContent = '';
        }
        function progress(n, total, stage) {
            if (!current()) throw new Error('Page changed');
            notice.textContent = (labels[stage] || labels.loading) + (total ? ' ' + n + '/' + total : '');
            if (!mounted) $('#pp-progress').text(notice.textContent);
        }
        function createTask(target, background, force = false) {
            let nextSend = 0;
            const task = { target, background, force, started: Date.now(), oldest: Infinity, cached: 0, report, checkpoint };
            function valid() {
                return current() && !stale && (!task.background || prepared === task);
            }
            function report(done, total, stage) {
                if (!valid()) return;
                if (!task.background) return progress(done, total, stage);
                meter.hidden = false;
                meter.max = Math.max(total, 1);
                if (total) meter.value = done;
                else meter.removeAttribute('value');
                const last = target.first + target.profile[preferences.pageKey] - 1;
                status.textContent = target.first + '–' + last + ' · ' + labels[stage] + (total ? ' ' + done + '/' + total : '');
            }
            async function checkpoint(kind) {
                while (valid()) {
                    if (!task.background) {
                        const wait = sortCooldownRemaining(kind);
                        if (wait > 0) {
                            notice.textContent = labels.limited + ' · ' + Math.ceil(wait / 1000) + 's';
                            if (!mounted) $('#pp-progress').text(notice.textContent);
                        }
                        return;
                    }
                    let delay;
                    if (document.hidden && !away.checked) status.textContent = labels.paused;
                    else if (foreground || !initialized) status.textContent = labels.waiting;
                    else {
                        const wait = sortCooldownRemaining(kind);
                        if (wait > 0) {
                            status.textContent = labels.limited + ' · ' + Math.ceil(wait / 1000) + 's';
                            delay = Math.min(wait, 1000);
                        } else if (!kind || Date.now() >= nextSend) {
                            if (kind) nextSend = Date.now() + 120;
                            return;
                        } else delay = nextSend - Date.now();
                    }
                    await new Promise(resolve => {
                        const wake = () => {
                            clearTimeout(timer);
                            document.removeEventListener('visibilitychange', wake);
                            away.removeEventListener('change', wake);
                            task.wake = null;
                            resolve();
                        };
                        const timer = delay == null ? null : setTimeout(wake, delay);
                        task.wake = wake;
                        document.addEventListener('visibilitychange', wake);
                        away.addEventListener('change', wake);
                    });
                }
                throw new Error('Group operation superseded');
            }
            return task;
        }
        async function collect(task) {
            const target = task.target;
            const count = target.profile[preferences.pageKey];
            const list = await source.load(target.first, count, target.mode, task.report, task);
            await task.checkpoint();
            const selected = source.select(list.works, saved);
            const result = await prepare(selected, target.profile, target.order, task.report, task);
            return { list, selected, result };
        }
        function startPreload(manual = false) {
            if (running || !current() || !toggle.checked || lastPage || prepared) return;
            const target = { ...state, first: state.first + state.profile[preferences.pageKey] };
            const task = createTask(target, manual ? 'manual' : true);
            prepared = task;
            retry.hidden = true;
            status.textContent = labels.loading;
            task.promise = collect(task);
            task.promise.then(({list}) => {
                if (prepared !== task || !current()) return;
                meter.hidden = false;
                meter.value = meter.max;
                status.textContent = target.first + '–' + list.last + ' · ' + labels.ready;
            }, error => {
                if (prepared !== task || !current()) return;
                prepared = null;
                retry.hidden = false;
                status.textContent = error.status === 429 ? labels.limited : '';
            });
        }
        function buildControls(next, stats, list) {
            const toolbar = $('<div class="pp-group-controls"></div>');
            const line = toolbar.get(0);
            const orderLabels = [labels.original, content === 'novel' ? labels.bookmarks : T.sort_sortByBookmark,
                T.sort_sortByLike, T.sort_sortByView];
            for (const order of (content === 'novel' ? [-1, 0] : [-1, 0, 1, 2])) {
                const btn = groupButton(orderLabels[order+1], () => {
                    if (order === state.order || (dirty && !window.confirm(labels.discard))) return;
                    run({ ...state, order });
                });
                btn.setAttribute('aria-pressed', String(next.order === order));
                line.appendChild(btn);
            }
            const count = next.profile[preferences.pageKey];
            for (const step of [-1, 1]) {
                const btn = groupButton(step < 0 ? labels.prev : labels.next, () => {
                    if (dirty && !window.confirm(labels.discard)) return;
                    run({ ...state, first: Math.max(1, state.first + step * count) });
                });
                btn.disabled = step < 0 ? next.first <= 1 : list.end;
                line.appendChild(btn);
            }
            const range = document.createElement('span');
            range.textContent = next.first + '–' + list.last;
            range.title = T.sort_barPageCount;
            line.appendChild(range);
            const binding = {
                pageRange: list.pageRange,
                name: root.dataset.group, profile: next.profile, mode: next.mode, grouped, setGrouping, ungroup,
                changed(value) { dirty = value; },
                submit(values, mode) {
                    const first = mode === state.mode ? state.first : 1;
                    run({ ...state, mode, first, profile: preferences.edit(state.profile, values) });
                },
            };
            toolbar.append(SortControls.groupBar(content, page, stats, toolbar, binding));
            return line;
        }
        async function run(next, initial = false, force = false) {
            if (running || !current()) return;
            running = true;
            stale = false;
            foreground++;
            const candidate = prepared;
            prepared = null;
            candidate?.wake?.();
            meter.hidden = retry.hidden = true;
            status.textContent = '';
            root.setAttribute('aria-busy','true');
            controls.inert = true;
            notice.textContent = labels.loading;
            try {
                const matches = candidate && candidate.target.first === next.first && candidate.target.mode === next.mode &&
                    candidate.target.profile === next.profile && candidate.target.order === next.order;
                if (matches && options.cache && Date.now() - candidate.started >= options.cache.ttl) force = true;
                const adopt = !force && matches;
                if (adopt) candidate.background = false;
                let task = adopt ? candidate : createTask(next, false, force);
                let batch = await (adopt ? candidate.promise : collect(task));
                if (stale || !current()) return;
                let cards = await render(batch.result.rows, next.order);
                if (stale || !current()) return;
                if (task.cached && (task.oldest > Date.now() || Date.now() - task.oldest >= options.cache.ttl)) {
                    task = createTask(next, false, true);
                    batch = await collect(task);
                    if (stale || !current()) return;
                    cards = await render(batch.result.rows, next.order);
                }
                if (stale || !current()) return;
                const { list, selected, result } = batch;
                const line = buildControls(next, result.stats, list);
                list.commit();
                heading.textContent = labels[saved ? 'saved' : 'unsaved'] + '  ' + result.rows.length + ' / ' + selected.length;
                if (!initial || !dirty) {
                    controls.replaceChildren(...line.childNodes);
                    dirty = false;
                } else {
                    const selector = '[data-pp-control="pp-filter-result"]';
                    const previous = controls.querySelector(selector);
                    if (previous) previous.textContent = line.querySelector(selector).textContent;
                }
                contentGrid.replaceChildren(cards);
                notice.textContent = result.rows.length ? '' : labels.empty;
                if (unshown.size) {
                    for (const work of result.rows) unshown.delete(work);
                    const hidden = Array.from(unshown).pop();
                    if (hidden) {
                        const message = selected.includes(hidden) ? labels.filtered : labels.outsideRange;
                        notice.textContent = message.replace('%1', hidden.id);
                    }
                }
                state = next;
                lastPage = list.end;
                cacheInfo.textContent = task.cached ? labels.cached + ' · ' + task.cached + ' · ' + new Date(task.oldest).toLocaleString() : '';
                refresh.hidden = !task.cached;
                toggle.disabled = lastPage;
                if (lastPage) {
                    stop();
                    status.textContent = labels.end;
                }
                if (!initial) preferences.save(state.profile, state.order);
                if (mounted && options.bind) options.bind(contentGrid, beginChange);
                iLog.i('Bookmark group ' + root.dataset.group + ': ' + result.rows.length + '/' + selected.length + ', details ' + result.details + '.');
            } catch (err) {
                if (stale || !current()) return;
                iLog.w('Bookmark group failed: ' + err);
                if (!mounted) throw err;
                stop();
                notice.replaceChildren(groupButton(labels.retry, () => {
                    if (!initial && dirty && !window.confirm(labels.discard)) return;
                    run(next, initial, force);
                }));
                if (err.status === 429) notice.prepend(labels.limited + ' ');
                if (!controls.children.length) {
                    const fallback = buildControls(state, { failed: true }, { last: state.first, end: true });
                    controls.replaceChildren(...fallback.childNodes);
                    heading.textContent = saved ? labels.saved : labels.unsaved;
                }
            } finally {
                foreground--;
                running = false;
                controls.inert = false;
                root.removeAttribute('aria-busy');
                if (stale) {
                    stale = false;
                    run(next, initial, force);
                } else startPreload();
                activePanel?.wake();
            }
        }
        return { run: () => run(state, true), dirty: () => dirty, refresh(work) {
            if (!!work.bookmarkData === saved) unshown.add(work);
            else unshown.delete(work);
            if (running) stale = true;
            else run(state, true);
        } };
    }
    panels.push(panel(false), panel(true));
    try {
        await panels[0].run();
    } catch (error) {
        if (!current()) throw error;
        $('#pp-loading').remove();
        $(grid).show();
        options.ready?.();
        showSortFailure(grid, error, () => {
            if (!current()) return;
            mountBookmarkGroups(options).catch(err => iLog.w('Group retry failed: ' + err));
        });
        return;
    }
    if (!current()) throw new Error('Group page or account changed');
    grid.before(host);
    mountGroupJumps(host, labels);
    const pager = options.pager && $(options.pager);
    const nextPage = $('#pp-nextPage-fixed');
    nextPage.hide();
    host.addEventListener('pp-groups-close', () => {
        activePanel?.stop();
        pager?.show();
        nextPage.show();
        grid.style.removeProperty('display');
        host.remove();
        document.getElementById('pp-group-jumps')?.remove();
    }, {once:true});
    function beginChange(id, bookmarkId) {
        const work = source.records.get(id);
        if (!work || pendingBookmarks.has(id) || !current()) return;
        if (String(work.bookmarkData?.id ?? '') !== (bookmarkId || '')) return;
        pendingBookmarks.add(id);
        return {
            save(bookmark) {
                const latest = source.records.get(id);
                latest.bookmarkData = bookmark ? { id: bookmark } : null;
                latest.ppBookmarkChanged = true;
                for (const panel of panels) panel.refresh(latest);
            },
            complete() { pendingBookmarks.delete(id); },
        };
    }
    mounted = true;
    grid.style.display = 'none';
    pager?.hide();
    $('#pp-loading').remove();
    if (options.bind) options.bind(host.querySelector('.pp-group-grid'), beginChange);
    if (options.ready) options.ready();
    await panels[1].run();
    initialized = true;
    activePanel?.wake();
    return panels;
}

/* ---------------------------------------- 页面内排序控件 ---------------------------------------- */
// 停止排序、取消排序与开始排序共用一条写入路径：只改写当前页面所属分组的字段，经 GMC.save 写入后，
// 由 gmcSaved 整页刷新，与设置面板保存后的行为一致。刷新会终止全部在途请求，排序流程本身因此不需要取消逻辑。
// 分组字段 id 形如 illustMemberEnable，页面部分由 getSortProfilePage 决定，与 ConvertSettingsFromGMC 读取时一致。
// page 缺省时取当前页面。控件传入创建时记下的页面，使控件残留到其他页面时也不会写错分组。
function sortControlFieldId(content, suffix, page) {
    return content + (page || getSortProfilePage(content)) + suffix;
}
// values 的键为字段后缀，例如 { Enable: false }。
function saveSortGroupAndReload(content, values, page, target) {
    Object.keys(values).forEach(function (suffix) {
        GMC.set(sortControlFieldId(content, suffix, page), values[suffix]);
    });
    if (target && target !== location.href) {
        // 改变年龄限制时直接进入新的搜索地址，避免先刷新旧地址。
        GMC.write(null, null, function () { });
        location.assign(target);
    } else {
        GMC.save();
    }
}
// 筛选写入会刷新页面。只为同一标签页的这一次刷新恢复手动排序和排序方式，不改变自动排序开关。
const resumeKey = 'pp-sorted-filter-reload';
function rememberSortedView(content, sorted, url) {
    if (!sorted) return;
    try {
        sessionStorage.setItem(resumeKey, JSON.stringify({
            content, type: sorted.sortType || 0, url, until: Date.now() + 60000,
        }));
    } catch (err) { /* 禁用会话存储时沿用分组设置。 */ }
}

// 与 Pixiv 搜索表单一致，全部省略 mode。r=1 避免站点重新套用上次的默认搜索条件。
function ageSearchUrl(href, mode) {
    const url = new URL(href);
    url.searchParams.delete('p');
    if (mode === 'all') url.searchParams.delete('mode');
    else url.searchParams.set('mode', mode);
    if (!url.searchParams.has('r')) url.searchParams.set('r', '1');
    return url.href;
}

function resumeSortedFilters(settings) {
    try {
        const value = sessionStorage.getItem(resumeKey);
        if (!value) return;
        sessionStorage.removeItem(resumeKey);
        const saved = JSON.parse(value);
        if (saved.url !== location.href || !Number.isFinite(saved.until) || saved.until < Date.now()) return;
        if (![0, 1, 2].includes(saved.type)) return;
        if (saved.content === 'novel') settings.enableNovelSort = true;
        if (saved.content === 'illust') {
            settings.enableSort = true;
            settings.resumeSortType = saved.type;
        }
    } catch (err) { /* 存储不可用时沿用分组设置。 */ }
}

function invalidBookmarkBound(minimum, maximum) {
    const valid = value => /^\d+$/.test(value) && Number.isSafeInteger(Number(value));
    if (!valid(minimum)) return 'favFilter';
    if (!valid(maximum) || (Number(maximum) > 0 && Number(maximum) <= Number(minimum))) return 'favMax';
    return null;
}

// raw 为开始排序栏各控件的原始取值。返回 { ok: true, values } 或 { ok: false, field }，field 为第一个不合法的项。
// 仅应用筛选时不校验或写入统计页数。只检查已勾选的条件。
function validateStartBarInput(content, raw) {
    let isIntAtLeast = function (s, min) {
        let t = String(s == null ? '' : s).trim();
        return /^\d+$/.test(t) && Number.isSafeInteger(Number(t)) && Number(t) >= min;
    };
    const filterOnly = raw.filterOnly === true;
    if (!filterOnly && !isIntAtLeast(raw.pageCount, 1)) {
        return { ok: false, field: 'pageCount' };
    }
    const minimum = raw.useFavFilter === false ? '0' : raw.favFilter;
    if (!isIntAtLeast(minimum, raw.useFavFilter ? 1 : 0)) {
        return { ok: false, field: 'favFilter' };
    }
    let values = { Enable: !filterOnly };
    if (!filterOnly) values.PageCount = String(parseInt(raw.pageCount, 10));
    values.FavFilter = String(parseInt(minimum, 10));
    if (raw.useFavMax !== undefined) {
        if (raw.useFavMax && (invalidBookmarkBound(minimum, raw.favMax) || Number(raw.favMax) === 0)) {
            return { ok: false, field: 'favMax' };
        }
        values.FavMax = raw.useFavMax ? String(Number(raw.favMax)) : '0';
    }
    const ids = parseUserIds(raw.hideByUserList);
    if (raw.hideByUser && !ids?.length) {
        return { ok: false, field: 'hideByUserList' };
    }
    if (raw.hideByTag) {
        if (!String(raw.hideByTagRegex || '').trim()) return { ok: false, field: 'hideByTagRegex' };
        try {
            new RegExp(raw.hideByTagRegex);
        } catch (err) {
            return { ok: false, field: 'hideByTagRegex' };
        }
    }
    values.HideByTag = !!raw.hideByTag;
    values.HideByTagRegex = String(raw.hideByTagRegex || '');
    values.HideByUser = !!raw.hideByUser;
    if (ids) values.HideByUserList = ids.join('|');
    if (raw.aiFilter !== undefined || raw.aiOnly !== undefined) {
        values.AiFilter = !!raw.aiFilter;
        values.AiOnly = !values.AiFilter && !!raw.aiOnly;
    }
    return { ok: true, values: values };
}
// 停止排序出现在排序加载提示内，取消排序出现在排序方式按钮之后，小说页在列表之前单独放置；
// 分组关闭「启用排序」时，在作品网格之前显示开始排序栏。每个控件在创建时记下所属分组，
// 点击时按记下的分组写入，站内跳转时由 reset 移除，不跨页面生效。
let SortControls = (function () {
    // 操作按钮共用的样式。背景为固定色，不随主题变化，文字取白色，属 injected-ui-theme-colors 规范
    // 所列有色底上的白字一类例外，白字对比度见各背景色的注释。
    const BUTTON_STYLE = 'cursor: pointer; box-sizing: border-box; display: inline-flex; align-items: center; height: 40px; ' +
        'padding: 0 24px; border: none; border-radius: 4px; font: inherit; font-weight: bold; color: #fff;';
    // 对比度 5.06，与排序方式按钮的三种背景色均不同。
    const STOP_COLOR = 'rgb(190, 70, 70)';
    // 对比度 5.17。
    const START_COLOR = 'rgb(0, 110, 200)';
    // 输入框的文字与背景用 pixiv 主题变量，不依赖继承，随亮色与暗色主题切换。
    const INPUT_STYLE = 'color: var(--charcoal-text1); background-color: var(--charcoal-surface1); border: 1px solid var(--charcoal-text3); ' +
        'border-radius: 4px; height: 32px; padding: 0 8px; box-sizing: border-box;';
    // 小说页的网格由 pixiv 异步渲染，等待的间隔与上限和 mainUserList 一致。
    const POLL_MS = 500;
    const WAIT_MAX_MS = 10000;
    const GUARD_MS = 1000;
    // 等待网格与守护开始排序栏共用的定时器，同一时刻只有一个。
    let barTimer = null;

    function stopBarTimer() {
        if (barTimer) {
            clearInterval(barTimer);
            barTimer = null;
        }
    }

    function removeStartBar() {
        stopBarTimer();
        $('#pp-start-sort-bar').remove();
    }

    // 分组在设置面板中的标题，例如「用户页 · 插画&漫画排序」。
    function groupTitle(content, page) {
        for (let i = 0; i < SORT_PROFILE_GROUPS.length; i++) {
            if (SORT_PROFILE_GROUPS[i][0] === content && SORT_PROFILE_GROUPS[i][1] === page) {
                return Texts[g_language][SORT_PROFILE_GROUPS[i][2]];
            }
        }
        return content + page;
    }

    // 取文案并把其中的 %1 换成分组标题。以函数作替换值，避免标题中的美元符号被当作替换模式。
    function hintText(key, content, page) {
        let title = groupTitle(content, page);
        return Texts[g_language][key].replace('%1', function () { return title; });
    }

    function makeButton(id, text, color, title) {
        return $('<button type="button"></button>')
            .attr('id', id)
            .attr('title', title)
            .attr('style', BUTTON_STYLE + ' background-color: ' + color + ';')
            .text(text);
    }

    // 写入并刷新。立即禁用按钮以防重复保存，写入失败时恢复，使用户可以重试或改用设置面板。
    function saveAndReload(button, content, values, page, sorted, target = location.href) {
        button.prop('disabled', true);
        if (sorted) {
            delete values.Enable;
            rememberSortedView(content, sorted, target);
        }
        try {
            saveSortGroupAndReload(content, values, page, target);
        } catch (e) {
            if (sorted) {
                try { sessionStorage.removeItem(resumeKey); } catch (err) { /* 禁用会话存储 */ }
            }
            iLog.e('Cannot save sort settings: ' + e);
            button.prop('disabled', false);
        }
    }

    // 与 PixivNS 的 findFilterGrid 使用相同的搜索页网格。
    // 这里用于轮询，找不到时返回 null 而不记录错误。
    function findNovelSearchList() {
        let worksContent = $('[data-ga4-label="works_content"]');
        if (worksContent.length > 0) {
            let cols = worksContent.find('[class*="col-span"]');
            if (cols.length > 0) {
                return cols.first().parent();
            }
        }
        let ul = $('section:first').find('ul:first');
        return ul.length === 0 ? null : ul;
    }

    // 当前页面所属的排序内容类型，页面不支持排序时返回 null。判定与排序入口一致：
    // 插画漫画看 getIllustSortSource，小说为小说搜索页，或 getNovelSortSource 非空的用户页与收藏页。
    function supportedContent() {
        if (getIllustSortSource(location.href) != null) {
            return 'illust';
        }
        if (g_pageType == PageType.NovelSearch) {
            return 'novel';
        }
        if ((g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel) && getNovelSortSource() != null) {
            return 'novel';
        }
        return null;
    }

    // 开始排序栏的插入位置：作品网格之前，即排序完成后排序方式按钮所在的位置。网格尚未出现时返回 null。
    function findAnchor(content) {
        if (content === 'illust') {
            let container = Pages[g_pageType].GetImageListContainer();
            return container ? $(container) : null;
        }
        if (g_pageType == PageType.NovelSearch) {
            return findNovelSearchList();
        }
        let grid = findUserListNovelGrid();
        return grid && grid.children('li').length > 0 ? grid : null;
    }

    // 浏览器默认的占位符颜色为灰色，在暗色背景上对比度不足 4.5。内联样式无法设置伪元素，所以单独注入一条规则，
    // 改用 pixiv 的主题变量，与输入框文字一样随亮色与暗色主题切换。
    function ensurePlaceholderStyle() {
        const styleId = 'pp-start-sort-style';
        if (document.getElementById(styleId)) {
            return;
        }
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) input::placeholder { color: var(--charcoal-text2); opacity: 1; }' +
            ':is(#pp-filter-fields,[data-pp-control="pp-filter-fields"]){width:100%}' +
            '.pp-page-choices{display:inline-flex;flex-wrap:wrap;gap:4px;max-width:100%}' +
            '.pp-page-choices:empty{display:none}' +
            '@media(max-width:520px){.pp-page-choices:has(button:nth-child(5)){order:1}}' +
            '.pp-page-choices button{min-width:30px;height:28px;padding:0 7px;cursor:pointer;font:inherit;border-radius:5px;' +
                'border:1px solid var(--charcoal-text3);color:var(--charcoal-text1);background:var(--charcoal-surface1)}' +
            '.pp-page-choices button:hover,.pp-page-choices button[aria-pressed=true]{border-color:var(--charcoal-brand,#0096fa)}' +
            '.pp-page-choices button[aria-pressed=true]{background:rgba(0,150,250,.14);box-shadow:inset 0 0 0 1px #0096fa}' +
            ':is(#pp-age-options,[data-pp-control="pp-age-options"]){display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;margin-left:auto}' +
            ':is(#pp-age-options,[data-pp-control="pp-age-options"]) button{cursor:pointer;padding:5px 12px;font:inherit;border-radius:6px;' +
                'color:var(--charcoal-text1);background:var(--charcoal-surface1);border:1px solid var(--charcoal-text3)}' +
            ':is(#pp-age-options,[data-pp-control="pp-age-options"]) button[aria-pressed=true]{color:white;background:#007460;border-color:#007460;cursor:default}' +
            ':is(#pp-age-options,[data-pp-control="pp-age-options"]) button:hover{border-color:#007460}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]).pp-sorted-filters{flex:0 0 100%;min-width:0;margin-bottom:0!important}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) [hidden]{display:none!important}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) :disabled{opacity:.6;cursor:not-allowed!important}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) label{cursor:pointer;white-space:nowrap}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) input[type=checkbox]{width:16px;height:16px;cursor:pointer;accent-color:#007460}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) button,:is(#pp-sort-pages,[data-pp-control="pp-sort-pages"]) button,:is(#pp-sort-pages,[data-pp-control="pp-sort-pages"]) label{white-space:nowrap}' +
            ':is(#pp-filter-pending,[data-pp-control="pp-filter-pending"]){font-weight:bold;color:var(--charcoal-text1)}' +
            ':is(#pp-start-sort-bar,[data-pp-control="pp-start-sort-bar"]) span:empty{display:none}';
        document.head.appendChild(style);
    }

    const filterLabels = [
        { sorted: '本次排序 %5 件 · 收藏数 %1 件 · 关键词 %2 件 · 用户 %3 件%6 · 合计隐藏 %4 件', other: ' · 其他规则另隐藏 %1 件',
            update: '更新结果', sortedHint: '保存页数和筛选条件，刷新页面并按当前方式排序。',
            groupHint: '保存页数和筛选条件，只更新本组结果。',
            saveError: '分组设置保存失败，请检查浏览器存储后重试。',
            rangeError: '请输入大于收藏数下限的正整数。',
            age: '年龄限制', all: '全部', safe: '全年龄',
            onlyAi: '只显示 AI', hideAi: '不显示 AI', selectRule: '请先勾选筛选条件', aiCount: ' · AI 筛选 %1 件',
            cancel: '清空筛选', minimum: '收藏数',
            applied: '已应用', off: '未启用筛选', pending: '更改尚未应用',
            count: '本页隐藏 · 收藏数 %1 件 · 关键词 %2 件 · 用户 %3 件%5 · 合计 %4 件', countHint: '同一作品可命中多项规则，合计只算一次。',
            failed: '本页部分数据获取失败', loading: '筛选中…',
            hint: '保存到「%1」并刷新。每页独立筛选，保留原顺序。', cancelHint: '取消勾选栏内筛选条件，提交后生效。',
            tagError: '请输入有效的标签关键词或正则表达式。' },
        { sorted: 'Sorted %5 · Bookmarks %1 · Keywords %2 · Users %3%6 · Total hidden %4', other: ' · Other filters hid %1 more',
            update: 'Update results', sortedHint: 'Save the page count and filters and reload with the current sort order.',
            groupHint: 'Save the page count and filters and update only this group.',
            saveError: 'Could not save grouping. Check browser storage and try again.',
            rangeError: 'Enter a positive whole number greater than the minimum.',
            age: 'Age restriction', all: 'All', safe: 'All ages',
            onlyAi: 'AI only', hideAi: 'Hide AI', selectRule: 'Select a filter first', aiCount: ' · AI filter %1',
            cancel: 'Clear filters', minimum: 'Bookmarks',
            applied: 'Applied', off: 'No filters', pending: 'Unapplied changes',
            count: 'Hidden here · Bookmarks %1 · Keywords %2 · Users %3%5 · Total %4', countHint: 'Each rule counts its matches. The total counts each work once.',
            failed: 'Some data could not be loaded', loading: 'Filtering…',
            hint: 'Save filters for “%1” and reload in the original order.', cancelHint: 'Uncheck the filters in this bar. Submit to apply.',
            tagError: 'Enter a valid tag or regular expression.' },
        { sorted: 'В выборке %5 · Закладки %1 · Ключевые слова %2 · Авторы %3%6 · Всего скрыто %4', other: ' · Другие фильтры скрыли ещё %1',
            update: 'Обновить результаты', sortedHint: 'Сохранить число страниц и фильтры и обновить страницу с той же сортировкой.',
            groupHint: 'Сохранить число страниц и фильтры и обновить только эту группу.',
            saveError: 'Не удалось сохранить группировку. Проверьте хранилище браузера и повторите попытку.',
            rangeError: 'Введите положительное целое число больше нижней границы.',
            age: 'Возраст', all: 'Все', safe: 'Для всех',
            onlyAi: 'Только ИИ', hideAi: 'Скрыть ИИ', selectRule: 'Выберите фильтр', aiCount: ' · Фильтр ИИ %1',
            cancel: 'Снять фильтры', minimum: 'Закладки',
            applied: 'Применено', off: 'Без фильтров', pending: 'Изменения не применены',
            count: 'Скрыто · Закладки %1 · Ключевые слова %2 · Авторы %3%5 · Всего %4', countHint: 'Работа может соответствовать нескольким правилам, но в итоге учитывается один раз.',
            failed: 'Не все данные загружены', loading: 'Фильтрация…',
            hint: 'Сохранить фильтры для «%1» и обновить страницу без сортировки.', cancelHint: 'Снять отметки фильтров. Примените изменения для сохранения.',
            tagError: 'Введите тег или регулярное выражение.' },
        { sorted: '並べ替え対象 %5 件 · ブックマーク数 %1 件 · キーワード %2 件 · ユーザー %3 件%6 · 合計非表示 %4 件', other: ' · その他の条件でさらに %1 件',
            update: '結果を更新', sortedHint: 'ページ数と絞り込み条件を保存し、現在の並び順で再読み込みします。',
            groupHint: 'ページ数と絞り込み条件を保存し、このグループだけを更新します。',
            saveError: '分類設定を保存できません。ブラウザーのストレージを確認して再試行してください。',
            rangeError: '下限を超える正の整数を入力してください。',
            age: '年齢制限', all: 'すべて', safe: '全年齢',
            onlyAi: 'AI のみ', hideAi: 'AI を除外', selectRule: '条件を選択してください', aiCount: ' · AI 条件 %1 件',
            cancel: '絞り込みを解除', minimum: 'ブックマーク数',
            applied: '適用中', off: '絞り込みなし', pending: '変更は未適用です',
            count: 'このページで非表示 · ブックマーク数 %1 件 · キーワード %2 件 · ユーザー %3 件%5 · 合計 %4 件', countHint: '複数の条件に一致した作品も合計では1件として数えます。',
            failed: '一部のデータを取得できませんでした', loading: '絞り込み中…',
            hint: '「%1」に保存して再読み込みします。表示順は変わりません。', cancelHint: 'この欄のチェックを外します。変更は適用後に反映されます。',
            tagError: '有効なタグまたは正規表現を入力してください。' },
    ];

    // 以 jQuery 逐个创建元素，取值一律经 val、prop、text、attr 写入，不拼接 HTML 字符串，
    // 因为标签与用户 ID 来自用户输入，拼接会带来注入风险。各项的初始值与设置面板一致。
    function buildStartBar(content, page, sorted, sortedActions, binding) {
        ensurePlaceholderStyle();
        let T = Texts[g_language];
        let novel = content === 'novel';
        const profile = binding ? binding.profile : readSortProfile(content, page);
        // 排序后复用操作区的宽度，未排序时栏宽与网格一致。
        let bar = $('<div></div>')
            .attr('id', 'pp-start-sort-bar')
            .attr('class', sorted ? 'pp-sorted-filters' : 'mx-auto [width:calc(var(--columns)*80px+(var(--columns)-1)*24px)] box-border')
            .attr('style', 'display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 10px; color: var(--charcoal-text1);');
        // 保留输入框的光标移动，避免冒泡至排序页的左右键翻页监听器。
        function keepArrowKeys(event) {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
        }
        bar.on('keydown', keepArrowKeys);
        let labeled = function (title, text, input, inputFirst) {
            let label = $('<label style="display: inline-flex; align-items: center; gap: 6px;"></label>').attr('title', title);
            let span = $('<span></span>').text(text);
            return inputFirst ? label.append(input, span) : label.append(span, input);
        };
        let numberInput = function (id, min, width, value) {
            return $('<input type="number" step="1" required>')
                .attr('id', id)
                .attr('min', min).attr('max', Number.MAX_SAFE_INTEGER)
                .attr('style', INPUT_STYLE + ' width: ' + width + 'px;')
                .val(value);
        };
        // 两个文本框没有可见标签，以对应开关的面板标签作为无障碍名称。
        let textInput = function (id, label, placeholder, value) {
            return $('<input type="text">')
                .attr('id', id)
                .attr('aria-label', label)
                .attr('placeholder', placeholder)
                .attr('style', INPUT_STYLE + ' width: clamp(128px, 11vw, 184px); max-width: 100%;')
                .val(value);
        };
        let checkbox = function (id, checked) {
            return $('<input type="checkbox">').attr('id', id).prop('checked', !!checked);
        };

        const copy = filterLabels[g_language] || filterLabels[1];
        const savedMin = Math.max(0, profile[novel ? 'novelFavFilter' : 'favFilter'] || 0);
        const savedMax = Math.max(0, profile[novel ? 'novelFavMax' : 'favMax'] || 0);
        // 关闭时写入 0 作为停用标记，另存上一次的数字，供同一分组下次勾选时使用。
        function lastBound(bound, value) {
            const storageKey = 'pp-last-' + bound + '-' + content + page + (binding ? '-' + binding.name : '');
            try {
                if (Number.isSafeInteger(value) && value > 0) {
                    localStorage.setItem(storageKey, String(value));
                    return value;
                }
                const previous = Number(localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey));
                return Number.isSafeInteger(previous) && previous > 0 ? previous : '';
            } catch (err) { return ''; }
        }

        let pageCount = numberInput('pp-start-pageCount', 1, 72, profile[novel ? 'novelPageCount' : 'pageCount']);
        const useFav = checkbox('pp-start-useFavFilter', savedMin > 0);
        let favFilter = numberInput('pp-start-favFilter', 1, 88, savedMin || lastBound('min'))
            .attr('aria-label', copy.minimum + ' ≥').attr('placeholder', '1+');
        const useMax = checkbox('pp-start-useFavMax', savedMax > 0);
        const favMax = numberInput('pp-start-favMax', 1, 88, savedMax || lastBound('max'))
            .attr('aria-label', copy.minimum + ' <').attr('placeholder', '∞');
        const row = () => $('<div style="display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;max-width:100%;"></div>');
        const sorting = row();
        const estimate = $('<span></span>').attr('id', 'pp-page-estimate').attr('aria-live', 'polite')
            .attr('style', 'white-space:nowrap;color:var(--charcoal-text2);font-variant-numeric:tabular-nums;');
        const originalPages = Number(pageCount.val());
        const pageChanged = () => pageCount.prop('valueAsNumber') !== originalPages;
        pageCount.attr('aria-describedby', 'pp-page-estimate');
        const choices = $('<div class="pp-page-choices" role="group"></div>').attr('aria-label', T.sort_barPageCount);
        let pageRange = binding ? binding.pageRange : sorted?.pageRange;
        if (!sorted) {
            pageRange = readPageRange(content, page, bar.get(0));
            // 站内跳转时，作品网格和标题中的总数可能分两次渲染。
            bar.on('pp-refresh-pages', () => {
                const next = readPageRange(content, page, bar.get(0));
                if (next?.total === pageRange?.total) return;
                pageRange = next;
                bindWorkEstimate(pageCount, estimate, content, page, choices, pageRange);
            });
        }
        bindWorkEstimate(pageCount, estimate, content, page, choices, pageRange);
        const pageLabel = labeled(T[novel ? 'setting_novelMaxPage' : 'setting_maxPage'], T.sort_barPageCount, pageCount);
        const pageControls = row().attr('id', 'pp-sort-pages').css('min-width', 0).append(pageLabel, choices, estimate);
        if (sorted) {
            pageControls.attr('style', 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:12px;' +
                'color:var(--charcoal-text1);min-width:0;max-width:100%;');
            pageControls.on('keydown', keepArrowKeys);
            sortedActions.append(pageControls);
        } else {
            const startButton = makeButton('pp-start-sort', T.sort_start, START_COLOR, hintText('sort_enableHint', content, page));
            startButton.click(() => submit(startButton, false));
            sorting.append(startButton, pageControls);
        }
        const filters = row().attr('id', 'pp-filter-fields');
        const actions = row().attr('id', 'pp-filter-actions').attr('style',
            'display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;width:100%;');
        bar.append(sorting, filters, actions);
        let key = function (name) {
            return novel ? 'novel' + name : name.charAt(0).toLowerCase() + name.slice(1);
        };
        let hideByTag = checkbox('pp-start-hideByTag', profile[key('HideByTag')]);
        let hideByTagRegex = textInput('pp-start-hideByTagRegex', T.setting_hideByTag, T.setting_hideByTagPlaceholder, profile[key('HideByTagRegex')]);
        let hideByUser = checkbox('pp-start-hideByUser', profile[key('HideByUser')]);
        let hideByUserList = textInput('pp-start-hideByUserList', T.setting_hideByUser, T.setting_hideByUserPlaceholder, profile[key('HideByUserList')]);
        bindUserIdInput(hideByUserList.get(0), refreshDraft);
        const hideAi = checkbox('pp-start-aiFilter', profile[key('AiFilter')]);
        const onlyAi = checkbox('pp-start-aiOnly', profile[key('AiOnly')]);
        const rules = [
            [useFav, favFilter, copy.minimum + ' ≥', T[novel ? 'setting_novelHideWork' : 'setting_hideWork']],
            [useMax, favMax, copy.minimum + ' <', T.setting_favMax],
            [hideByTag, hideByTagRegex, T.sort_barHideByTag, T.setting_hideByTag],
            [hideByUser, hideByUserList, T.sort_barHideByUser, T.setting_hideByUser],
        ];

        // 已保存的摘要不随草稿变化。旧版允许勾选空表达式，不把这类规则标为已生效。
        const saved = [];
        if (savedMin) saved.push(copy.minimum + ' ≥ ' + savedMin);
        if (savedMax) saved.push(copy.minimum + ' < ' + savedMax);
        const pattern = String(profile[key('HideByTagRegex')] || '');
        if (profile[key('HideByTag')] && pattern.trim()) {
            try {
                new RegExp(pattern);
                saved.push(T.sort_barHideByTag);
            } catch (err) { /* 与 makePageExclusion 的忽略策略一致。 */ }
        }
        if (profile[key('HideByUser')] && parseUserIds(profile[key('HideByUserList')])?.length) saved.push(T.sort_barHideByUser);
        if (hideAi.prop('checked')) saved.push(copy.hideAi);
        if (onlyAi.prop('checked')) saved.push(copy.onlyAi);
        // 清空筛选只关闭栏内条件。设置面板的额外规则仅计入摘要。
        const hasBarFilters = saved.length > 0;
        if (sorted) {
            if (profile[key('HideFavorite')] && !sorted.ignoreFavorite) saved.push(T[novel ? 'setting_novelHideFav' : 'setting_hideFav']);
            if (profile.hideFollowed) saved.push(T.setting_hideFollowed);
            if (profile.hideCountLessThan > 0) saved.push(T.setting_hideByCountLessThan + ' ' + profile.hideCountLessThan);
            if (profile.hideCountMoreThan > 0) saved.push(T.setting_hideByCountMoreThan + ' ' + profile.hideCountMoreThan);
        }
        const summary = $('<span></span>').attr('id', 'pp-filter-status').attr('role', 'status')
            .attr('style', 'font-weight:600;color:var(--charcoal-text1);')
            .text(saved.length ? [copy.applied, ...saved].join(' · ') : copy.off);
        const result = $('<span></span>').attr('id', 'pp-filter-result').attr('title', copy.countHint)
            .attr('aria-live', 'polite').attr('style', 'color:var(--charcoal-text2);');
        const pending = $('<span></span>').attr('id', 'pp-filter-pending').attr('aria-live', 'polite');
        if (sorted?.failed) {
            result.text(copy.failed);
        } else if (sorted) {
            const other = sorted.total - sorted.primary;
            const aiCount = hideAi.prop('checked') || onlyAi.prop('checked') ? copy.aiCount.replace('%1', sorted.ai || 0) : '';
            const extra = aiCount + (other ? copy.other.replace('%1', other) : '');
            result.text(copy.sorted.replace('%1', sorted.below).replace('%2', sorted.tags).replace('%3', sorted.users)
                .replace('%4', sorted.total).replace('%5', sorted.input).replace('%6', extra) +
                (sorted.unavailable ? ' · ' + copy.failed : ''));
        }
        sorting.append(summary, result, pending);
        const updateHint = sorted ? copy.sortedHint : copy.hint.replace('%1', () => groupTitle(content, page));
        const applyButton = makeButton('pp-apply-filters', copy.update, 'rgb(0, 116, 96)', updateHint);
        applyButton.click(() => submit(applyButton, !sorted));
        actions.append(applyButton);
        if (hasBarFilters) {
            const cancel = makeButton('pp-cancel-filters', copy.cancel, STOP_COLOR, copy.cancelHint);
            cancel.click(() => {
                for (const [toggle, input] of rules) {
                    toggle.prop('checked', false);
                    input.prop('disabled', true);
                    input.get(0).setCustomValidity('');
                }
                hideAi.prop('checked', false);
                onlyAi.prop('checked', false);
                refreshDraft();
            });
            actions.append(cancel);
        }

        const snapshot = () => JSON.stringify([
            ...rules.map(([toggle, input]) => toggle.prop('checked') ? String(input.val() || '') : null),
            hideAi.prop('checked'), onlyAi.prop('checked'),
        ]);
        const baseline = snapshot();
        const labels = groupLabels();
        const grouping = checkbox('pp-toggle-groups', binding?.grouped);
        const grouped = () => grouping.prop('checked');
        grouping.on('change', () => {
            if (binding) binding.setGrouping(grouped());
            else refreshDraft();
        });
        grouping.on('pp-sync-groups', refreshDraft);
        filters.append(labeled(labels.enable, labels.enable, grouping, true));

        const href = location.href;
        const selected = binding ? binding.mode : new URL(href).searchParams.get('mode');
        const initialMode = selected === 'safe' || selected === 'r18' ? selected : 'all';
        let mode = initialMode;
        if (page === 'Search') {
            const group = $('<div></div>').attr('id', 'pp-age-options').attr('role', 'group').attr('aria-label', copy.age);
            group.append($('<span></span>').text(copy.age));
            for (const [value, title] of [['all', copy.all], ['safe', copy.safe], ['r18', 'R-18']]) {
                const choice = $('<button type="button"></button>').attr('id', 'pp-age-' + value)
                    .attr('aria-pressed', String(mode === value)).text(title);
                choice.click(() => {
                    mode = value;
                    group.find('button').attr('aria-pressed', 'false');
                    choice.attr('aria-pressed', 'true');
                    refreshDraft();
                });
                group.append(choice);
            }
            actions.append(group);
        }
        function refreshDraft() {
            favMax.get(0).setCustomValidity('');
            const edited = baseline !== snapshot() || mode !== initialMode || (!!sorted && pageChanged());
            if (binding) {
                if (bar.get(0).isConnected) binding.changed(edited);
                applyButton.attr('title', grouped() ? copy.groupHint : labels.disable);
            }
            // 仅筛当前页无法分组。勾选后由“开始排序”校验并提交页数。
            applyButton.prop('hidden', !sorted && grouped());
            if (grouped() !== !!binding) {
                pending.text(copy.pending + ' · ' + (sorted ? copy.update : T.sort_start));
            } else {
                pending.text(edited ? copy.pending : '');
            }
        }
        for (const [toggle, input, label, hint] of rules) {
            filters.append(row().append(labeled(hint, label, toggle, true), input));
            input.prop('disabled', !toggle.prop('checked'));
            toggle.on('change', function () {
                input.prop('disabled', !this.checked);
                input.get(0).setCustomValidity('');
                refreshDraft();
            });
            input.on('input', function () {
                this.setCustomValidity('');
                refreshDraft();
            });
        }
        if (sorted) pageCount.on('input', refreshDraft);
        bindAiOptions(hideAi, onlyAi, refreshDraft);
        filters.append(row().append(
            labeled(T.setting_onlyAiWork, copy.onlyAi, onlyAi, true),
            labeled(T.setting_hideAiWork, copy.hideAi, hideAi, true)
        ));
        refreshDraft();

        function submit(button, filterOnly) {
            if (location.href !== href || (filterOnly && grouped())) return;
            if (binding && !grouped()) {
                if (binding.ungroup() === false) pending.text(copy.saveError);
                return;
            }
            if (filterOnly && mode === initialMode && !hasBarFilters && !rules.some(([toggle]) => toggle.prop('checked')) &&
                !hideAi.prop('checked') && !onlyAi.prop('checked')) {
                pending.text(copy.selectRule);
                return;
            }
            const numberText = input => {
                const n = input.prop('valueAsNumber');
                return Number.isFinite(n) ? String(n) : '';
            };
            const result = validateStartBarInput(content, {
                filterOnly, pageCount: numberText(pageCount),
                useFavFilter: useFav.prop('checked'), favFilter: numberText(favFilter),
                useFavMax: useMax.prop('checked'), favMax: numberText(favMax),
                hideByTag: hideByTag.prop('checked'), hideByTagRegex: hideByTagRegex.val(),
                hideByUser: hideByUser.prop('checked'), hideByUserList: hideByUserList.val(),
                aiFilter: hideAi.prop('checked'), aiOnly: onlyAi.prop('checked'),
            });
            if (!result.ok) {
                const input = { pageCount, favFilter, favMax, hideByTagRegex, hideByUserList }[result.field].get(0);
                if (result.field === 'favMax') input.setCustomValidity(copy.rangeError);
                if (result.field === 'hideByTagRegex') input.setCustomValidity(copy.tagError);
                if (result.field === 'hideByUserList') input.setCustomValidity(T.setting_userIdError);
                input.reportValidity();
                return;
            }
            lastBound('min', Number(numberText(favFilter)) || savedMin);
            lastBound('max', Number(numberText(favMax)) || savedMax);
            if (binding) return binding.submit(result.values, mode);
            const target = mode === initialMode ? href : ageSearchUrl(href, mode);
            if (!grouped()) return saveAndReload(button, content, result.values, page, sorted, target);

            // 仅切换分组时复用两组各自的偏好，普通列表的设置独立保存。
            const changes = [];
            if (baseline !== snapshot() || pageChanged()) {
                const upper = bookmarkGroupProfile(content, page, false, profile);
                const next = upper.edit(upper.profile, result.values);
                changes.push([upper.key, upper.serialize(next, sorted?.sortType ?? upper.order)]);
                if (pageChanged()) {
                    const lower = bookmarkGroupProfile(content, page, true, profile);
                    const resized = lower.edit(lower.profile, { PageCount: result.values.PageCount });
                    changes.push([lower.key, lower.serialize(resized, lower.order)]);
                }
            }
            if (!saveGrouping(content, page, true, changes)) {
                pending.text(copy.saveError);
                return;
            }
            button.prop('disabled', true);
            rememberSortedView(content, sorted, target);
            if (target === href) location.reload();
            else location.assign(target);
        }
        if (binding) {
            // 两套面板保留相同样式，所有 ID 和无障碍引用按组隔离。
            for (const element of [bar.get(0), pageControls.get(0)]) {
                for (const node of [element, ...element.querySelectorAll('[id]')]) {
                    node.dataset.ppControl = node.id;
                    node.id = node.id + '-' + binding.name;
                }
            }
            pageCount.attr('aria-describedby', 'pp-page-estimate-' + binding.name);
        }
        return bar;
    }

    // 只统计当前网格内仍被隐藏的卡片。按作品 ID 分别去重，避免重复节点和轮询影响计数。
    function pageFilterResult(grid, settings, copy) {
        if (settings.pageFilterState === 'loading') return copy.loading;
        const below = new Set(), tags = new Set(), users = new Set(), ai = new Set(), total = new Set();
        for (const card of grid.querySelectorAll('[data-pp-fav-hidden]')) {
            const match = settings.pageFilterMatches?.get(card);
            if (!match) continue;
            if (match.below) below.add(match.id);
            if (match.tag) tags.add(match.id);
            if (match.user) users.add(match.id);
            if (match.ai) ai.add(match.id);
            total.add(match.id);
        }
        if (settings.pageFilterState === 'failed' && !total.size) return copy.failed;
        const aiCount = settings.pageAiFilter ? copy.aiCount.replace('%1', ai.size) : '';
        const message = copy.count.replace('%1', below.size).replace('%2', tags.size)
            .replace('%3', users.size).replace('%4', total.size).replace('%5', aiCount);
        return settings.pageFilterState === 'failed' ? message + ' · ' + copy.failed : message;
    }

    // 守护开始排序栏：pixiv 重新渲染时可能把栏移除。地址已变化则停止；栏被移除而网格仍在，则重新插入；
    // 网格也不在文档中，说明列表被重新渲染，停止守护。
    function guardStartBar(bar, anchor, url) {
        stopBarTimer();
        barTimer = setInterval(function () {
            try {
                if (location.href !== url) {
                    stopBarTimer();
                    return;
                }
                if (document.documentElement.contains(bar.get(0))) {
                    bar.triggerHandler('pp-refresh-pages');
                    const result = document.getElementById('pp-filter-result');
                    if (result && document.getElementById('pp-cancel-filters')) {
                        const copy = filterLabels[g_language] || filterLabels[1];
                        const message = pageFilterResult(anchor.get(0), g_settings, copy);
                        if (result.textContent !== message) result.textContent = message;
                    }
                    return;
                }
                if (!document.documentElement.contains(anchor.get(0))) {
                    iLog.i('Start sort bar: works list was re-rendered, stop guarding.');
                    stopBarTimer();
                    return;
                }
                anchor.before(bar);
            } catch (e) {
                // 定时器回调里的异常不经过对外接口的保护，在此收口并停止，避免每秒重复抛出。
                stopBarTimer();
                iLog.e('Start sort bar guard failed: ' + (e && e.stack || e));
            }
        }, GUARD_MS);
    }

    // 排序加载提示插入之后调用。本次排序已开始，开始排序栏随即移除，再在加载提示内追加停止按钮与说明。
    // 加载提示没有插入成功时不追加。
    function attachStop(content) {
        removeStartBar();
        let loading = $('#pp-loading');
        if (loading.length === 0) {
            return;
        }
        $('#pp-stop-sort-box').remove();
        let page = getSortProfilePage(content);
        let hint = hintText('sort_disableHint', content, page);
        let button = makeButton('pp-stop-sort', Texts[g_language].sort_stop, STOP_COLOR, hint);
        button.click(function () {
            if (g_settings.bookmarkGroups) localStorage.removeItem(bookmarkGroupKey(content, page));
            saveAndReload(button, content, { Enable: false }, page);
        });
        let note = $('<p id="pp-stop-sort-hint" style="font-size: 12px; margin-top: 6px; color: var(--charcoal-text2);"></p>').text(hint);
        loading.append($('<div id="pp-stop-sort-box" style="margin-top: 12px;"></div>').append(button, note));
    }

    // 插画漫画的排序方式按钮创建之后调用，在其右侧追加取消排序。
    function appendCancel(sortDiv, stats) {
        let page = getSortProfilePage('illust');
        let button = makeButton('pp-cancel-sort', Texts[g_language].sort_cancel, STOP_COLOR, hintText('sort_disableHint', 'illust', page))
            .css('margin-left', '10px');
        button.click(function () {
            saveAndReload(button, 'illust', { Enable: false }, page);
        });
        $(sortDiv).css({ flexWrap: 'wrap', rowGap: '10px' }).append(button);
        $(sortDiv).append(buildStartBar('illust', page, stats, $(sortDiv)));
    }

    // 小说重建完成之后调用。小说页没有排序方式按钮，在列表之前单独放置取消排序。
    function showNovelCancel(ul, stats) {
        $('#pp-novel-sort-actions').remove();
        let page = getSortProfilePage('novel');
        let button = makeButton('pp-cancel-sort', Texts[g_language].sort_cancel, STOP_COLOR, hintText('sort_disableHint', 'novel', page));
        button.click(function () {
            saveAndReload(button, 'novel', { Enable: false }, page);
        });
        const actions = $('<div id="pp-novel-sort-actions" class="mx-auto [width:calc(var(--columns)*80px+(var(--columns)-1)*24px)] box-border" style="display:flex;flex-wrap:wrap;row-gap:10px;margin-bottom:10px;"></div>');
        $(ul).before(actions.append(button));
        actions.append(buildStartBar('novel', page, stats, actions));
    }

    // Load 确认页面就绪后调用。页面支持排序而所属分组关闭了「启用排序」时，在作品网格之前显示开始排序栏。
    function start() {
        if (g_settings.bookmarkGroups || $('#pp-cancel-sort').length) return;
        removeStartBar();
        let content = supportedContent();
        if (content == null) {
            return;
        }
        let enabled = content === 'novel' ? g_settings.enableNovelSort : g_settings.enableSort;
        // 分组已开启则由排序流程接管。已有加载提示，说明工具栏的手动排序先于页面就绪而开始，同样不显示。
        if (enabled || $('#pp-loading').length > 0) {
            return;
        }
        let page = getSortProfilePage(content);
        let url = location.href;
        let bar;
        let place = function (giveUp) {
            try {
                if (location.href !== url) {
                    stopBarTimer();
                    return;
                }
                let anchor = findAnchor(content);
                if (anchor != null) {
                    bar ??= buildStartBar(content, page);
                    anchor.before(bar);
                    if (page === 'Member') bar.triggerHandler('pp-refresh-pages');
                }
                // 网格缺失，或取到的网格已脱离文档而使 before 没有插入时，等下一轮重新取网格。
                if (bar && document.documentElement.contains(bar.get(0))) {
                    guardStartBar(bar, anchor, url);
                } else if (giveUp) {
                    stopBarTimer();
                    iLog.w('Start sort bar: works list not found after 10s, skipped.');
                }
            } catch (e) {
                // 轮询回调里的异常不经过对外接口的保护，在此收口并停止轮询，避免每 500 毫秒重复抛出。
                stopBarTimer();
                iLog.e('Start sort bar failed: ' + (e && e.stack || e));
            }
        };
        let waited = 0;
        barTimer = setInterval(function () {
            waited += POLL_MS;
            place(waited >= WAIT_MAX_MS);
        }, POLL_MS);
        place(false);
    }

    // 站内跳转时一并移除绑定旧排序批次的按钮。
    function reset() {
        removeStartBar();
        $('#pp-stop-sort-box').remove();
        document.getElementById('pp-bookmark-groups')?.dispatchEvent(new Event('pp-groups-close'));
        $('#pp-novel-sort-actions').remove();
        $('#sortTypeButtons').remove();
        $('#pp-cancel-sort').remove();
    }

    // 控件只是排序流程的附属，自身出错不得拖垮排序、预览与站内跳转的处理，异常只记录日志。
    function guarded(name, fn) {
        return function () {
            try {
                return fn.apply(this, arguments);
            } catch (e) {
                iLog.e('Sort control ' + name + ' failed: ' + (e && e.stack || e));
            }
        };
    }

    return {
        groupBar: buildStartBar,
        attachStop: guarded('attachStop', attachStop),
        appendCancel: guarded('appendCancel', appendCancel),
        showNovelCancel: guarded('showNovelCancel', showNovelCancel),
        start: guarded('start', start),
        reset: guarded('reset', reset),
    };
})();
/* ---------------------------------------- 设置 ---------------------------------------- */
function SetLocalStorage(name, value) {
    localStorage.setItem(name, JSON.stringify(value));
}
function GetLocalStorage(name) {
    const value = localStorage.getItem(name);
    if (!value) return null;
    return value;
}
function ShowInstallMessage() {
    $('#pp-bg').remove();
    let bg = $('<div id="pp-bg"></div>').css({
        'width': document.documentElement.clientWidth + 'px', 'height': document.documentElement.clientHeight + 'px', 'position': 'fixed',
        'z-index': 999999, 'background-color': 'rgba(0,0,0,0.8)',
        'left': '0px', 'top': '0px'
    });
    $('body').append(bg);

    bg.get(0).innerHTML = '<img id="pps-close"src="https://pp-1252089172.cos.ap-chengdu.myqcloud.com/Close.png"style="position: absolute; right: 35px; top: 20px; width: 32px; height: 32px; cursor: pointer;"><div style="position: absolute;width: 40%;left: 30%;top: 25%;font-size: 25px; text-align: center; color: white;">' + Texts[g_language].install_title + '</div><br>' + Texts[g_language].install_body;
    $('#pps-close').click(function () {
        $('#pp-bg').remove();
    });
}
function ShowUpgradeMessage() {
    $('#pp-bg').remove();
    let bg = $('<div id="pp-bg"></div>').css({
        'width': document.documentElement.clientWidth + 'px', 'height': document.documentElement.clientHeight + 'px', 'position': 'fixed',
        'z-index': 999999, 'background-color': 'rgba(0,0,0,0.8)',
        'left': '0px', 'top': '0px'
    });
    $('body').append(bg);

    let body = Texts[g_language].upgrade_body;
    bg.get(0).innerHTML = '<img id="pps-close"src="https://pp-1252089172.cos.ap-chengdu.myqcloud.com/Close.png"style="position: absolute; right: 35px; top: 20px; width: 32px; height: 32px; cursor: pointer;"><div style="position: absolute;width: 40%;left: 30%;top: 25%;font-size: 25px; text-align: center; color: white;">'
        + Texts[g_language].install_title
        + '</div><br><div style="position:absolute;left:50%;top:30%;font-size:20px;color:white;transform:translate(-50%,0);height:50%;overflow:auto;">'
        + body + '</div>';
    $('#pps-close').click(function () {
        $('#pp-bg').remove();
    });
}
// 当前页面适用的排序分组。取不到时回落到搜索页组，使首页、排行榜等不排序的页面
// 也得到一组完整的扁平字段，上游在这些页面上读取的就是排序分组的值。
function getSortProfilePage(content) {
    if (content === 'illust') {
        if (g_pageType == PageType.Member) {
            return 'Member';
        }
        if (g_pageType == PageType.BookMarkArtwork) {
            return 'Bookmark';
        }
        return 'Search';
    }
    if (g_pageType == PageType.MemberNovel) {
        return 'Member';
    }
    if (g_pageType == PageType.BookMarkNovel) {
        return 'Bookmark';
    }
    return 'Search';
}
// 读取一组排序设置并转为扁平字段名。数值字段沿用上游的 parseInt 与「|| 默认值」兜底。
function readSortProfile(content, page) {
    let defs = content === 'illust' ? ILLUST_SORT_FIELDS : NOVEL_SORT_FIELDS;
    let profile = {};
    defs.forEach(function (d) {
        if (d[2] === 'hidden') {
            return;
        }
        let value = GMC.get(content + page + d[0]);
        if (d[0] === 'HideByUserList') {
            value = formatUserIds(value);
        } else if (d[0] === 'FavMax') {
            value = Number(value);
            if (!Number.isSafeInteger(value) || value <= 0) value = 0;
        } else if (d[2] === 'text' && typeof d[3] === 'number') {
            value = parseInt(value) || d[3];
        }
        profile[d[1]] = value;
    });
    // 旧文件或导入的配置可能带有无效上限。避免把整个列表筛空。
    if (profile.favMax <= profile.favFilter) profile.favMax = 0;
    if (profile.novelFavMax <= profile.novelFavFilter) profile.novelFavMax = 0;
    if (profile.aiFilter) profile.aiOnly = false;
    if (profile.novelAiFilter) profile.novelAiOnly = false;
    return profile;
}
function ConvertSettingsFromGMC() {
    // 上游遗留的逗号分隔标签列表转为正则，对三个插画漫画组各执行一次，转换后清空源字段。
    let tagListConverted = false;
    ['Search', 'Member', 'Bookmark'].forEach(function (page) {
        let hideByTagList = GMC.get('illust' + page + 'HideByTagList');
        if (hideByTagList != null && hideByTagList != '') {
            GMC.set('illust' + page + 'HideByTagRegex', hideByTagList.replace(/,|，/g, '|'));
            GMC.set('illust' + page + 'HideByTagList', '');
            tagListConverted = true;
        }
    });
    if (tagListConverted) {
        GMC.save();
    }

    let settings = {
        'enablePreview': GMC.get('enablePreview'),
        'enableAnimePreview': GMC.get('enableAnimePreview'),
        'enableAnimeDownload': GMC.get('enableAnimeDownload'),
        'original': GMC.get('original'),
        'previewDelay': parseInt(GMC.get('previewDelay')) || 200,
        'previewByKey': GMC.get('previewByKey'),
        'linkBlank': GMC.get('linkBlank'),
        'pageByKey': GMC.get('pageByKey'),
        'fullSizeThumb': GMC.get('fullSizeThumb'),
        'previewFullScreen': GMC.get('previewFullScreen'),
        'previewKey': 17,
        'scrollLockWhenPreview': GMC.get('scrollLockWhenPreview'),
        'enableBookmarkCountBadge': GMC.get('enableBookmarkCountBadge'),
        'groupCacheHours': Number(GMC.get('groupCacheHours')),
        // 0 表示不使用缓存，因此不能沿用「|| 默认值」的兜底，否则 0 会被改成 24。
        'bookmarkCountCacheHours': (function (v) { return Number.isFinite(v) && v >= 0 ? v : 24; })(parseFloat(GMC.get('bookmarkCountCacheHours'))),
    };

    // 六组全部读出保存在 sortProfiles 中，再把当前页面适用的插画漫画组与小说组展开到顶层。
    // 前提是单次页面加载只有一种页面类型生效，这由 Load() 按首个命中的 CheckUrl 取 g_pageType 保证。
    settings.sortProfiles = { illust: {}, novel: {} };
    ['Search', 'Member', 'Bookmark'].forEach(function (page) {
        settings.sortProfiles.illust[page.toLowerCase()] = readSortProfile('illust', page);
        settings.sortProfiles.novel[page.toLowerCase()] = readSortProfile('novel', page);
    });
    Object.assign(settings,
        settings.sortProfiles.illust[getSortProfilePage('illust').toLowerCase()],
        settings.sortProfiles.novel[getSortProfilePage('novel').toLowerCase()]);
    return settings;
}
// 从上游的两组排序设置迁移到六组设置。上游字段 id 不带页面前缀，搬到搜索页的两组；
// 用户页与收藏页的组保持默认值，与上游搜索页的默认值一致。
// 以 settingsSchemaVersion 判断是否已迁移，而不以目标字段是否为空判断，
// 因为用户可能主动把某项改回默认值或清空。重复调用直接返回，不产生写入。
// 旧值从 gmc-frame 的原始存储中读取：旧字段已不在 GM_config 的 fields 中，GMC.get 取不到。
// 2026-09-30 实测本脚本未 @grant GM_getValue，GM_config 以页面 localStorage 的 gmc-frame 键存储。
function MigrateSortSettingsSchema() {
    if ((parseInt(GMC.get('settingsSchemaVersion')) || 0) >= SETTINGS_SCHEMA_VERSION) {
        return false;
    }
    let raw = localStorage.getItem('gmc-frame');
    // GMC.write 只序列化当前已定义的字段并整体覆盖 gmc-frame，上游的 18 个旧 id 会随之消失。
    // 写入前留存一份原始内容，使回退到上游或旧版本时可以手动恢复配置。只在首次迁移时留存，
    // 不覆盖已有备份，因为再次迁移时的存储可能已被上游脚本改写过。
    const BACKUP_KEY = 'gmc-frame.schema1-backup';
    if (raw && localStorage.getItem(BACKUP_KEY) === null) {
        localStorage.setItem(BACKUP_KEY, raw);
    } else if (raw && localStorage.getItem(BACKUP_KEY) !== null && /"enableSort"\s*:/.test(raw)) {
        // 已迁移过却再次出现旧 id，说明上游脚本在本脚本之后保存过设置，
        // 两者共用 gmc-frame，上游保存时会删掉六组设置。用户页与收藏页组将回到默认值。
        iLog.w('Sort settings were overwritten by another script sharing gmc-frame (likely the upstream Pixiv Previewer). Keep only one of them enabled.');
    }
    let stored = {};
    try {
        stored = JSON.parse(raw || '{}') || {};
    } catch (e) {
        iLog.w('Cannot parse stored settings, sort settings start from defaults.');
    }
    let moved = 0;
    ILLUST_SORT_FIELDS.forEach(function (d) {
        if (Object.prototype.hasOwnProperty.call(stored, d[1])) {
            GMC.set('illustSearch' + d[0], stored[d[1]]);
            moved++;
        }
    });
    NOVEL_SORT_FIELDS.forEach(function (d) {
        if (Object.prototype.hasOwnProperty.call(stored, d[1])) {
            GMC.set('novelSearch' + d[0], stored[d[1]]);
            moved++;
        }
    });
    GMC.set('settingsSchemaVersion', SETTINGS_SCHEMA_VERSION);
    // 用 write 而不是 save：save 会触发 gmcSaved，后者刷新整个页面。
    GMC.write(null, null, function () { });
    iLog.i('Sort settings migrated to schema ' + SETTINGS_SCHEMA_VERSION + ', ' + moved + ' fields moved to the search page groups.');
    return true;
}
function MigrateFromOldSetting() {
    let oldSettings = GetLocalStorage('PixivPreview');
    if (oldSettings && oldSettings != 'null') {
        let settings = JSON.parse(oldSettings);
        if (settings) {
            // 迁移设置。排序相关的值写入搜索页的两组，其余字段 id 不变。
            GMC.set('enablePreview', settings.enablePreview);
            GMC.set('enableAnimePreview', settings.enableAnimePreview);
            GMC.set('illustSearchEnable', settings.enableSort);
            GMC.set('enableAnimeDownload', settings.enableAnimeDownload);
            GMC.set('original', settings.original);
            GMC.set('previewDelay', settings.previewDelay);
            GMC.set('previewByKey', settings.previewByKey);
            GMC.set('illustSearchPageCount', settings.pageCount);
            GMC.set('illustSearchFavFilter', settings.favFilter);
            GMC.set('illustSearchAiFilter', settings.aiFilter);
            GMC.set('illustSearchAiOnly', settings.aiOnly);
            GMC.set('illustSearchHideFavorite', settings.hideFavorite);
            GMC.set('illustSearchHideFollowed', settings.hideFollowed);
            GMC.set('illustSearchHideByTag', settings.hideByTag);
            GMC.set('illustSearchHideByTagRegex', settings.hideByTagRegex);
            GMC.set('linkBlank', settings.linkBlank);
            GMC.set('pageByKey', settings.pageByKey);
            GMC.set('fullSizeThumb', settings.fullSizeThumb);
            GMC.set('novelSearchEnable', settings.enableNovelSort);
            GMC.set('novelSearchPageCount', settings.novelPageCount);
            GMC.set('novelSearchFavFilter', settings.novelFavFilter);
            GMC.set('novelSearchHideFavorite', settings.novelHideFavorite);
            let langString = 'PixivPreviewLang';
            SetLocalStorage(langString, parseInt(settings.lang));
            SetLocalStorage('PixivPreview', null);
            return true;
        }
    }
    return false;
}
function GetSettings() {
    let upgraded = MigrateFromOldSetting();
    MigrateSortSettingsSchema();

    let versionString = 'PixivPreviewVersion';
    let oldVersionData = GetLocalStorage(versionString);
    let oldVersion = null;
    if (oldVersionData) {
        oldVersion = JSON.parse(oldVersionData);
    }

    if (upgraded) {
        SetLocalStorage(versionString, g_version);
        ShowUpgradeMessage();
    } else if (oldVersion == null) {
        // 新安装
        SetLocalStorage(versionString, g_version);
        ShowInstallMessage();
    } else if (oldVersion != g_version) {
        // 升级
        SetLocalStorage(versionString, g_version);
        ShowUpgradeMessage();
    }

    return ConvertSettingsFromGMC();
}
function UpdateLogLevel() {
    let level = GMC.get('logLevel');
    if (level == 'error') {
        iLog.setLogLevel(iLog.LogLevel.Error);
    } else if (level == 'warning') {
        iLog.setLogLevel(iLog.LogLevel.Warning);
    } else if (level == 'info') {
        iLog.setLogLevel(iLog.LogLevel.Info);
    } else if (level == 'debug') {
        iLog.setLogLevel(iLog.LogLevel.Verbose);
    }
}
function ShowSetting() {
    GMC.open();
}
function SetTargetBlank(returnMap) {
    if (g_settings.linkBlank) {
        let target = [];
        $.each(returnMap.controlElements, function (i, e) {
            if (e.tagName == 'A') {
                target.push(e);
            }
        });

        $.each($(returnMap.controlElements).find('a'), function (i, e) {
            target.push(e);
        });

        let tempTarget = [];
        $.each(target, (i, e) => {
            let pol = $(e).find('polyline');
            if (pol.length > 0 && pol.get(0).className.baseVal.indexOf('WedgeIcon_arrow') != -1) {
                return true;
            }
            tempTarget.push(e);
        });

        $.each(tempTarget, function (i, e) {
            $(e).attr({ 'target': '_blank', 'rel': 'external' });
            // js监听跳转，特殊处理
            if (g_pageType == PageType.Home || g_pageType == PageType.Member || g_pageType == PageType.Artwork || g_pageType == PageType.BookMarkNew || g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkArtwork || g_pageType == PageType.BookMarkNovel) {
                e.addEventListener("click", function (ev) {
                    ev.stopPropagation();
                })
            }
        });
    }
}
/* --------------------------------------- 主函数 --------------------------------------- */
let loadInterval = null;
let navigationTimer = null;
let itv = null;
function MigrationLanguage() {
    let oldSettings = GetLocalStorage('PixivPreview');
    if (oldSettings && oldSettings != 'null') {
        let settings = JSON.parse(oldSettings);
        if (settings) {
            return parseInt(settings.lang);
        }
    }

    let langString = 'PixivPreviewLang';
    let langData = GetLocalStorage(langString);
    if (langData == null || langData == 'null') {
        return Lang.auto;
    } else {
        return parseInt(langData);
    }
}
function AutoDetectLanguage() {
    g_language = MigrationLanguage();
    if (g_language == Lang.auto) {
        let lang = $('html').attr('lang');
        if (lang && lang.indexOf('zh') != -1) {
            // 简体中文和繁体中文都用简体中文
            g_language = Lang.zh_CN;
        } else if (lang && lang.indexOf('ja') != -1) {
            g_language = Lang.ja_JP;
        } else {
            // 其他的统一用英语，其他语言也不知道谷歌翻译得对不对
            g_language = Lang.en_US;
        }
    }
}
function Load() {
    // 匹配当前页面
    for (let i = 0; i < PageType.PageTypeCount; i++) {
        // PageTypeCount 可能先于 Pages 的对应条目扩充，缺项跳过而不是抛异常。
        // 缺少此防护时，新增枚举值后 Pages[i] 为 undefined 会使脚本在所有页面失效。
        if (!Pages[i]) {
            continue;
        }
        if (Pages[i].CheckUrl(location.href)) {
            g_pageType = i;
            break;
        }
    }
    if (g_pageType >= 0) {
        iLog.i('Current page is ' + Pages[g_pageType].PageTypeString);
    } else {
        iLog.w('Unsupported page.');
        clearInterval(loadInterval);
        loadInterval = null;
        return;
    }

    // 设置按钮
    let toolBar = Pages[g_pageType].GetToolBar();
    if (toolBar) {
        iLog.d(toolBar);
        clearInterval(loadInterval);
        loadInterval = null;
    } else {
        iLog.w('Get toolbar failed.');
        return;
    }

    window.onresize = function () {
        if ($('#pp-bg').length > 0) {
            let screenWidth = document.documentElement.clientWidth;
            let screenHeight = document.documentElement.clientHeight;
            $('#pp-bg').css({ 'width': screenWidth + 'px', 'height': screenHeight + 'px' });
        }
    };

    // 读取设置
    g_maxXhr = parseInt(GMC.get('maxXhr'));
    g_settings = GetSettings();
    resumeSortedFilters(g_settings);
    groupedContent(g_settings);

    // 手动排序按钮在当前页面的排序关闭时显示。小说页按小说组的开关判断，
    // 上游一律按插画漫画的开关判断，六组拆分后关闭某个小说组时该页会没有按钮。
    let isNovelPageType = g_pageType == PageType.NovelSearch || g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel;
    let currentSortEnabled = isNovelPageType ? g_settings?.enableNovelSort : g_settings?.enableSort;
    if ($('#pp-sort').length === 0 && !currentSortEnabled) {
        const newListItem = document.createElement('div');
        const newButton = document.createElement('button');
        newButton.id = 'pp-sort';
        newButton.style.cssText = 'background-color: rgb(0, 0, 0); margin-top: 5px; opacity: 0.8; cursor: pointer; border: none; padding: 0px; border-radius: 24px; width: 48px; height: 48px;';
        newButton.innerHTML = `<span style="color: white;vertical-align: text-top;">${Texts[g_language].text_sort}</span>`;
        newListItem.appendChild(newButton);
        toolBar.appendChild(newListItem);

        $(newButton).click(function () {
            this.disabled = true;
            runPixivPreview(true);
            setTimeout(() => {
                this.disabled = false;
            }, 7000);
        });
    }

    // A fixed next page button next to the setting button
    if ($('#pp-nextPage-fixed').length === 0) {
        const newListItem = document.createElement('div');
        newListItem.innerHTML = '';
        const newButton = document.createElement('button');
        newButton.id = 'pp-nextPage-fixed';
        newButton.style.cssText = 'background-color: rgb(0, 0, 0); margin-top: 5px; opacity: 0.8; cursor: pointer; border: none; padding: 12px; border-radius: 24px; width: 48px; height: 48px;';
        newButton.innerHTML = '<svg viewBox="0 0 120 120" width="24" height="24" stroke="white" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(90deg);"> <polyline points="60,105 60,8"></polyline> <polyline points="10,57 60,8 110,57"></polyline> </svg>';
        newListItem.appendChild(newButton);
        toolBar.appendChild(newListItem);

        $(newButton).click(function () {
            let nextPageHref = null;

            if (document.getElementById('pp-bookmark-groups')) return;
            // Try to reuse .pp-nextPage, otherwise fallback to Pixiv native paginator's last link (>)
            let nextPageAnchor = $('.pp-nextPage');
            if (nextPageAnchor.length > 0) {
                if (nextPageAnchor.is('[hidden]')) return;
                nextPageHref = nextPageAnchor.attr('href');
            } else {
                nextPageHref = [...document.querySelectorAll("nav")].find(nav => [...nav.children].filter(el => el.tagName === "A").every(el => /\?p=\d+$/.test(el.href)))?.lastElementChild?.href ?? null;
            }

            // Open the next page if available
            if (nextPageHref != null) {
                location.href = nextPageHref;
            }
        });
    }

    if ($('#pp-settings').length === 0) {
        const newListItem = document.createElement('div');
        const newButton = document.createElement('button');
        newButton.id = 'pp-settings';
        newButton.style.cssText = 'background-color: rgb(0, 0, 0); margin-top: 5px; opacity: 0.8; cursor: pointer; border: none; padding: 12px; border-radius: 24px; width: 48px; height: 48px;';
        newButton.innerHTML = '<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" viewBox="0 0 1000 1000" enable-background="new 0 0 1000 1000" xml:space="preserve" style="fill: white;"><metadata> Svg Vector Icons : http://www.sfont.cn </metadata><g><path d="M377.5,500c0,67.7,54.8,122.5,122.5,122.5S622.5,567.7,622.5,500S567.7,377.5,500,377.5S377.5,432.3,377.5,500z"></path><path d="M990,546v-94.8L856.2,411c-8.9-35.8-23-69.4-41.6-100.2L879,186L812,119L689,185.2c-30.8-18.5-64.4-32.6-100.2-41.5L545.9,10h-94.8L411,143.8c-35.8,8.9-69.5,23-100.2,41.5L186.1,121l-67,66.9L185.2,311c-18.6,30.8-32.6,64.4-41.5,100.3L10,454v94.8L143.8,589c8.9,35.8,23,69.4,41.6,100.2L121,814l67,67l123-66.2c30.8,18.6,64.5,32.6,100.3,41.5L454,990h94.8L589,856.2c35.8-8.9,69.4-23,100.2-41.6L814,879l67-67l-66.2-123.1c18.6-30.7,32.6-64.4,41.5-100.2L990,546z M500,745c-135.3,0-245-109.7-245-245c0-135.3,109.7-245,245-245s245,109.7,245,245C745,635.3,635.3,745,500,745z"></path></g></svg>';
        newListItem.appendChild(newButton);
        toolBar.appendChild(newListItem);

        $(newButton).click(function () {
            ShowSetting();
        });
    }

    // g_csrfToken
    if (g_pageType == PageType.Search || g_pageType == PageType.NovelSearch || g_pageType == PageType.Member || g_pageType == PageType.BookMarkArtwork || g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel) {
        $.get(location.href, function (data) {
            let matched = data.match(/token\\":\\"([a-z0-9]{32})/);
            if (matched != null && matched.length > 0) {
                g_csrfToken = matched[1];
                iLog.d('Got g_csrfToken: ' + g_csrfToken);
            } else {
                iLog.e('Can not get g_csrfToken, so you can not add works to bookmark when sorting has enabled.');
            }
        });
    }

    function checkPageElements() {
        let returnMap = Pages[g_pageType].ProcessPageElements();
        if (!returnMap.loadingComplete) {
            return;
        }

        iLog.d('Process page comlete, sorting and prevewing begin.');
        iLog.d(returnMap);

        clearInterval(itv);
        itv = null;

        SetTargetBlank(returnMap);
        runPixivPreview();
        if (!g_settings.bookmarkGroups) BookmarkCountBadge.start();
        SortControls.start();
    }
    // 先建好计时器再立即检查。就绪路径能清除刚建立的计时器，避免页面元素轮询重复启动。
    if (itv != null) clearInterval(itv);
    itv = setInterval(checkPageElements, 500);
    if (isNovelPageType || getIllustSortSource(location.href)) checkPageElements();
    function runPixivPreview(eventFromButton = false) {
        if ($('#pp-loading').length || (eventFromButton && (!g_sortComplete || $('#pp-cancel-sort').length || g_settings.bookmarkGroups))) return;
        try {
            if (g_pageType == PageType.Artwork) {
                Pages[g_pageType].Work();
                if (g_settings.enablePreview) {
                    PixivPreview();
                }
            }
            else if (getIllustSortSource(location.href) != null) {
                if (g_settings.enableSort || eventFromButton) {
                    g_sortComplete = false;
                    // 预览只启用一次。排序被推迟时 PixivSK 会先经 onDeferred 启用预览，
                    // 排序完成后的回调不得再次调用 PixivPreview，否则事件会被重复绑定。
                    let previewStarted = false;
                    let startPreview = function () {
                        if (!g_settings.bookmarkGroups && g_settings.enablePreview && !previewStarted) {
                            previewStarted = true;
                            PixivPreview();
                        }
                    };
                    PixivSK(function () {
                        g_sortComplete = true;
                        startPreview();
                    }, false, function () {
                        // 推迟期间尚未隐藏列表，站内跳转无需整页刷新。
                        g_sortComplete = true;
                        startPreview();
                    });
                } else if (g_settings.enablePreview) {
                    PixivPreview();
                }
            } else if (g_pageType == PageType.NovelSearch || g_pageType == PageType.MemberNovel || g_pageType == PageType.BookMarkNovel) {
                if (g_settings.enableNovelSort || eventFromButton) {
                    PixivNS();
                } else if (g_settings.novelFavFilter > 0 || g_settings.novelFavMax > 0 || g_settings.novelHideByTag || g_settings.novelHideByUser ||
                    g_settings.novelAiFilter || g_settings.novelAiOnly) {
                    // 独立筛选只取当前页，不改顺序。
                    PixivNS({ filterOnly: true });
                }
            } else if (g_settings.enablePreview) {
                PixivPreview();
            }
        }
        catch (e) {
            iLog.e('Unknown error: ' + e);
        }
    }
}
function StartLoad() {
    if (navigationTimer !== null) return;
    loadInterval = setInterval(Load, 1000);
    navigationTimer = setInterval(function () {
        if (location.href != initialUrl) {
            // 排序中点击搜索tag，可能导致进行中的排序出现混乱，加取消太麻烦，直接走刷新
            if (!g_sortComplete) {
                location.href = location.href;
                return;
            }
            // fix 主页预览图出现后点击图片，进到详情页，预览图不消失的问题
            if ($('.pp-main').length > 0) {
                $('.pp-main').remove();
            }
            initialUrl = location.href;
            clearInterval(loadInterval);
            loadInterval = null;
            clearInterval(itv);
            itv = null;
            clearInterval(autoLoadInterval);
            $('#pp-sort-failure').remove();
            $('#pp-loading').next().show().end().remove();
            $(document).off('keydown.ppNovel keydown.ppPreview');
            BookmarkCountBadge.stop();
            SortControls.reset();
            if (g_novelFavFilterStop) { g_novelFavFilterStop(); g_novelFavFilterStop = null; }
            autoLoadInterval = null;
            g_pageType = -1;
            // 站内跳转后的首轮检查同样立即执行，缺条件时再按 300 毫秒轮询。
            loadInterval = setInterval(Load, 300);
            if (!Pages[PageType.Artwork]?.CheckUrl(location.href)) Load();
        }
    }, 1000);
    if (!Pages[PageType.Artwork]?.CheckUrl(location.href)) Load();
}
function LoadJQ() {
    checkJQuery().then(function (isLoad) {
        if (isLoad) {
            AutoDetectLanguage();
            gmcInit();
        } else {
            setTimeout(LoadJQ, 1000);
        }
    });
}
LoadJQ();
