package app.daftar.notes;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.IntentSender;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.graphics.Color;
import android.view.View;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.app.AlertDialog;
import android.widget.EditText;
import android.text.InputType;
import android.widget.Toast;
import com.google.android.gms.auth.api.identity.*;
import com.google.android.gms.common.api.Scope;
import java.io.OutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import android.database.Cursor;
import android.provider.OpenableColumns;
import android.content.ClipData;
import org.json.JSONObject;
import java.util.Collections;

public class MainActivity extends Activity {
  static final String URL = "https://daftar-notes.pages.dev/";
  static final int RC_AUTH = 77, RC_FILE = 78, RC_PICK = 79;
  String shared; String pickId = "";
  WebView web; ValueCallback<Uri[]> fileCb; String pendingId;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setBackgroundColor(Color.TRANSPARENT); setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false); s.setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new Bridge(), "DaftarNative");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if ("daftar-notes.pages.dev".equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {}
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onJsConfirm(WebView v, String url, String msg, JsResult r) {
        new AlertDialog.Builder(MainActivity.this).setMessage(msg).setPositiveButton("تمام", (d, w) -> r.confirm()).setNegativeButton("إلغاء", (d, w) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show(); return true; }
      @Override public boolean onJsAlert(WebView v, String url, String msg, JsResult r) {
        new AlertDialog.Builder(MainActivity.this).setMessage(msg).setPositiveButton("تمام", (d, w) -> r.confirm()).setOnCancelListener(d -> r.confirm()).show(); return true; }
      @Override public boolean onJsPrompt(WebView v, String url, String msg, String def, JsPromptResult r) {
        EditText e = new EditText(MainActivity.this); e.setText(def); e.setInputType(InputType.TYPE_CLASS_TEXT); e.setTextDirection(View.TEXT_DIRECTION_LOCALE);
        new AlertDialog.Builder(MainActivity.this).setMessage(msg).setView(e).setPositiveButton("تمام", (d, w) -> r.confirm(e.getText().toString())).setNegativeButton("إلغاء", (d, w) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show(); return true; }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        try { startActivityForResult(p.createIntent(), RC_FILE); } catch (Exception e) { fileCb = null; return false; }
        return true;
      }
    });
    Intent in = getIntent(); handleIntent(in, false);
    String start = URL; Uri d = in == null ? null : in.getData();
    if (d != null && "daftar-notes.pages.dev".equals(d.getHost()) && "https".equals(d.getScheme())) start = d.toString();
    web.loadUrl(start);
  }

  void handleIntent(Intent in, boolean live) {
    if (in == null) return;
    if (Intent.ACTION_SEND.equals(in.getAction()) && in.getType() != null && in.getType().startsWith("text/")) {
      try { JSONObject o = new JSONObject(); String t = in.getStringExtra(Intent.EXTRA_TEXT), s = in.getStringExtra(Intent.EXTRA_SUBJECT);
        o.put("t", s == null ? "" : s); o.put("x", t == null ? "" : t); shared = o.toString(); } catch (Exception e) {}
      if (live) js("window.__sharedCheck&&window.__sharedCheck()");
    } else if (live && in.getData() != null && "daftar-notes.pages.dev".equals(in.getData().getHost())) { runOnUiThread(() -> web.loadUrl(in.getData().toString())); }
  }
  @Override protected void onNewIntent(Intent in) { super.onNewIntent(in); setIntent(in); handleIntent(in, true); }

  @Override public void onBackPressed() {
    web.evaluateJavascript("(window.__back?window.__back():false)", v -> { if (!"true".equals(v)) finish(); });
  }

  void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }
  void tokenDone(String id, String token, String err) {
    js("window.__tokCb&&window.__tokCb(" + q(id) + "," + q(token) + "," + q(err) + ")");
  }
  static String q(String s) { return s == null ? "null" : "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ") + "'"; }

  void authorize(String id) {
    pendingId = id;
    AuthorizationRequest req = AuthorizationRequest.builder()
      .setRequestedScopes(Collections.singletonList(new Scope("https://www.googleapis.com/auth/drive.appdata"))).build();
    Identity.getAuthorizationClient(this).authorize(req).addOnSuccessListener(r -> {
      if (r.hasResolution()) {
        try { startIntentSenderForResult(r.getPendingIntent().getIntentSender(), RC_AUTH, null, 0, 0, 0); }
        catch (IntentSender.SendIntentException e) { tokenDone(id, null, "resolution failed"); }
      } else tokenDone(id, r.getAccessToken(), null);
    }).addOnFailureListener(e -> tokenDone(id, null, String.valueOf(e.getMessage())));
  }

  void deliverPicked(Intent data) {
    final java.util.ArrayList<Uri> us = new java.util.ArrayList<>();
    if (data != null) { ClipData cd = data.getClipData(); if (cd != null) { for (int i = 0; i < cd.getItemCount(); i++) us.add(cd.getItemAt(i).getUri()); } else if (data.getData() != null) us.add(data.getData()); }
    final String pid = pickId;
    new Thread(() -> {
      for (Uri u : us) {
        try {
          String name = "file", mime = getContentResolver().getType(u);
          try (Cursor c = getContentResolver().query(u, null, null, null, null)) { if (c != null && c.moveToFirst()) { int ix = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); if (ix >= 0) name = c.getString(ix); } }
          ByteArrayOutputStream bo = new ByteArrayOutputStream(); byte[] buf = new byte[65536]; int n;
          try (InputStream is = getContentResolver().openInputStream(u)) { while ((n = is.read(buf)) > 0) { bo.write(buf, 0, n); if (bo.size() > 14000000) throw new Exception("big"); } }
          String b64 = Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
          String fid = Long.toString(System.nanoTime(), 36); int CH = 600000, tot = Math.max(1, (b64.length() + CH - 1) / CH);
          for (int i = 0; i < tot; i++) js("window.__pk&&__pk(" + q(fid) + "," + q(pid) + "," + q(name) + "," + q(mime == null ? "" : mime) + "," + i + "," + tot + "," + q(b64.substring(i * CH, Math.min(b64.length(), (i + 1) * CH))) + ")");
        } catch (Exception e) { js("window.__pkErr&&__pkErr(" + q(String.valueOf(e.getMessage())) + ")"); }
      }
    }).start();
  }

  @Override protected void onActivityResult(int rc, int res, Intent data) {
    super.onActivityResult(rc, res, data);
    if (rc == RC_PICK) { if (res == RESULT_OK) deliverPicked(data); return; }
    if (rc == RC_FILE && fileCb != null) { fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); fileCb = null; }
    if (rc == RC_AUTH && pendingId != null) {
      String id = pendingId; pendingId = null;
      try {
        AuthorizationResult r = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(data);
        tokenDone(id, r.getAccessToken(), null);
      } catch (Exception e) { tokenDone(id, null, String.valueOf(e.getMessage())); }
    }
  }

  class Bridge {
    @JavascriptInterface public String getShared() { String s = shared; shared = null; return s == null ? "" : s; }
    @JavascriptInterface public void pick(String kind, String id) { runOnUiThread(() -> {
      try { pickId = id; Intent i = new Intent(Intent.ACTION_GET_CONTENT); i.setType("image".equals(kind) ? "image/*" : "*/*"); i.addCategory(Intent.CATEGORY_OPENABLE); i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        startActivityForResult(Intent.createChooser(i, null), RC_PICK);
      } catch (Exception e) { js("window.__pkErr&&__pkErr('picker')"); } }); }
    @JavascriptInterface public void openFile(String name, String mime, String b64) {
      try {
        ContentValues v = new ContentValues(); v.put(MediaStore.Downloads.DISPLAY_NAME, name); v.put(MediaStore.Downloads.MIME_TYPE, mime);
        Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
        Intent in = new Intent(Intent.ACTION_VIEW); in.setDataAndType(u, mime); in.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(in); } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "مفيش تطبيق يفتح الملف ده، اتحفظ في التنزيلات", Toast.LENGTH_LONG).show()); }
      } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "فشل فتح الملف", Toast.LENGTH_LONG).show()); }
    }
    @JavascriptInterface public void setBars(String bg, boolean dark) { runOnUiThread(() -> { try {
      int c = Color.parseColor(bg); getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c);
      int f = View.SYSTEM_UI_FLAG_VISIBLE; if (!dark) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      getWindow().getDecorView().setSystemUiVisibility(f); getWindow().getDecorView().setBackgroundColor(c); } catch (Exception e) {} }); }
    @JavascriptInterface public void haptic(int ms) { runOnUiThread(() -> { try { Vibrator vb = (Vibrator) getSystemService(VIBRATOR_SERVICE); vb.vibrate(VibrationEffect.createOneShot(Math.max(5, ms), VibrationEffect.DEFAULT_AMPLITUDE)); } catch (Exception e) {} }); }
    @JavascriptInterface public void requestToken(String id) { runOnUiThread(() -> authorize(id)); }
    @JavascriptInterface public void open(String url) { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) {} }
    @JavascriptInterface public void saveFile(String name, String mime, String b64) {
      try {
        ContentValues v = new ContentValues();
        v.put(MediaStore.Downloads.DISPLAY_NAME, name); v.put(MediaStore.Downloads.MIME_TYPE, mime);
        Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
        runOnUiThread(() -> Toast.makeText(MainActivity.this, "اتحفظ في التنزيلات: " + name, Toast.LENGTH_LONG).show());
      } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "فشل الحفظ", Toast.LENGTH_LONG).show()); }
    }
  }
}
