package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color as AndroidColor
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.ui.theme.MyApplicationTheme
import java.io.IOException

private const val APP_ORIGIN_HOST = "appassets.androidplatform.net"
private const val GAME_ENTRY_URL = "https://$APP_ORIGIN_HOST/assets/index.html"

class MainActivity : ComponentActivity() {

  private var gameWebView: WebView? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    configureImmersiveLandscape()

    setContent {
      MyApplicationTheme {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
          EighthHouseScreen(
            onWebViewCreated = { webView -> gameWebView = webView },
          )
        }
      }
    }
  }

  override fun onResume() {
    super.onResume()
    configureImmersiveLandscape()
    gameWebView?.onResume()
  }

  override fun onPause() {
    gameWebView?.onPause()
    super.onPause()
  }

  override fun onDestroy() {
    gameWebView?.let { webView ->
      (webView.parent as? ViewGroup)?.removeView(webView)
      webView.destroy()
    }
    gameWebView = null
    super.onDestroy()
  }

  private fun configureImmersiveLandscape() {
    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.systemBarsBehavior =
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.hide(WindowInsetsCompat.Type.systemBars())
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun EighthHouseScreen(
  onWebViewCreated: (WebView) -> Unit,
) {
  var isLoading by remember { mutableStateOf(true) }
  var hasLoadError by remember { mutableStateOf(false) }
  var webViewRef by remember { mutableStateOf<WebView?>(null) }

  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background),
  ) {
    AndroidView(
      modifier = Modifier
        .fillMaxSize()
        .testTag("game_webview"),
      factory = { context ->
        WebView(context).apply {
          layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT,
          )
          setBackgroundColor(AndroidColor.parseColor("#1A1410"))
          overScrollMode = View.OVER_SCROLL_NEVER
          isHorizontalScrollBarEnabled = false
          isVerticalScrollBarEnabled = false
          isFocusable = true
          isFocusableInTouchMode = true

          settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
          }

          webViewClient = LocalAssetsWebViewClient(
            context = context,
            onLoaded = {
              isLoading = false
              hasLoadError = false
            },
            onError = {
              isLoading = false
              hasLoadError = true
            },
          )

          loadUrl(GAME_ENTRY_URL)
          webViewRef = this
          onWebViewCreated(this)
        }
      },
    )

    AnimatedVisibility(
      visible = isLoading && !hasLoadError,
      exit = fadeOut(),
    ) {
      Box(
        modifier = Modifier
          .fillMaxSize()
          .background(MaterialTheme.colorScheme.background)
          .safeDrawingPadding(),
        contentAlignment = Alignment.Center,
      ) {
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.Center,
        ) {
          CircularProgressIndicator(
            modifier = Modifier.size(40.dp),
            color = MaterialTheme.colorScheme.primary,
            strokeWidth = 3.dp,
          )
          Spacer(modifier = Modifier.height(16.dp))
          Text(
            text = stringResource(R.string.loading_house),
            style = MaterialTheme.typography.titleMedium,
            color = MaterialTheme.colorScheme.onBackground,
          )
        }
      }
    }

    if (hasLoadError) {
      Box(
        modifier = Modifier
          .fillMaxSize()
          .background(MaterialTheme.colorScheme.background)
          .safeDrawingPadding()
          .padding(24.dp),
        contentAlignment = Alignment.Center,
      ) {
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.Center,
        ) {
          Text(
            text = stringResource(R.string.error_loading),
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onBackground,
            textAlign = TextAlign.Center,
          )
          Spacer(modifier = Modifier.height(16.dp))
          Button(
            onClick = {
              hasLoadError = false
              isLoading = true
              webViewRef?.loadUrl(GAME_ENTRY_URL)
            },
            modifier = Modifier.testTag("retry_load_button"),
          ) {
            Text(text = stringResource(R.string.retry_button))
          }
        }
      }
    }
  }
}

private class LocalAssetsWebViewClient(
  private val context: Context,
  private val onLoaded: () -> Unit,
  private val onError: () -> Unit,
) : WebViewClient() {

  override fun shouldInterceptRequest(
    view: WebView?,
    request: WebResourceRequest,
  ): WebResourceResponse? {
    val uri = request.url
    if (uri.host != APP_ORIGIN_HOST) {
      return super.shouldInterceptRequest(view, request)
    }

    val rawPath = uri.path ?: return null
    if (!rawPath.startsWith("/assets/")) {
      return null
    }

    val assetPath = rawPath.removePrefix("/assets/").trimStart('/')
    if (assetPath.isEmpty()) return null

    return try {
      val stream = context.assets.open(assetPath)
      val mimeType = guessMimeType(assetPath)
      WebResourceResponse(
        mimeType,
        "UTF-8",
        200,
        "OK",
        mapOf("Access-Control-Allow-Origin" to "*"),
        stream,
      )
    } catch (_: IOException) {
      WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), null)
    }
  }

  override fun onPageFinished(view: WebView?, url: String?) {
    super.onPageFinished(view, url)
    onLoaded()
  }

  override fun onReceivedError(
    view: WebView?,
    request: WebResourceRequest?,
    error: WebResourceError?,
  ) {
    super.onReceivedError(view, request, error)
    if (request?.isForMainFrame == true) {
      onError()
    }
  }

  private fun guessMimeType(path: String): String =
    when {
      path.endsWith(".html", ignoreCase = true) -> "text/html"
      path.endsWith(".js", ignoreCase = true) || path.endsWith(".mjs", ignoreCase = true) ->
        "application/javascript"
      path.endsWith(".css", ignoreCase = true) -> "text/css"
      path.endsWith(".json", ignoreCase = true) -> "application/json"
      path.endsWith(".png", ignoreCase = true) -> "image/png"
      path.endsWith(".jpg", ignoreCase = true) || path.endsWith(".jpeg", ignoreCase = true) ->
        "image/jpeg"
      path.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
      path.endsWith(".mp3", ignoreCase = true) -> "audio/mpeg"
      path.endsWith(".wav", ignoreCase = true) -> "audio/wav"
      else -> "application/octet-stream"
    }
}
