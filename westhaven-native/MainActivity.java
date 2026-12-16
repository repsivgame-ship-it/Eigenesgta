package com.westhaven.nativecity;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.graphics.Color;
import android.net.Uri;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
 static final String HOST="appassets.androidplatform.net";
 WebView web;
 @Override public void onCreate(Bundle b){
  super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);immersive();
  web=new WebView(this);web.setBackgroundColor(Color.BLACK);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportZoom(false);
  web.setWebChromeClient(new WebChromeClient(){@Override public void onPermissionRequest(PermissionRequest r){r.deny();}@Override public boolean onConsoleMessage(ConsoleMessage m){android.util.Log.d("Westhaven",m.message());return true;}});
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !HOST.equals(r.getUrl().getHost());}
   @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){return local(r);}
   @Override public boolean onRenderProcessGone(WebView w,RenderProcessGoneDetail d){w.destroy();web=null;TextView t=new TextView(MainActivity.this);t.setPadding(40,40,40,40);t.setBackgroundColor(Color.BLACK);t.setTextColor(Color.WHITE);t.setTextSize(20);t.setText("Grafikprozess beendet. Tippen zum Neustart.");t.setOnClickListener(v->recreate());setContentView(t);return true;}
  });setContentView(web);web.loadUrl("https://"+HOST+"/index.html");
 }
 void immersive(){getWindow().getDecorView().setSystemUiVisibility(5894|1024|512);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
 WebResourceResponse error(int n,String msg){return new WebResourceResponse("text/plain","UTF-8",n,msg,new HashMap<String,String>(),new ByteArrayInputStream(msg.getBytes()));}
 WebResourceResponse local(WebResourceRequest r){Uri u=r.getUrl();if(!"https".equals(u.getScheme())||!HOST.equals(u.getHost()))return error(403,"Offline");String p=u.getPath();if(p==null||p.equals("/"))p="/index.html";if(p.contains("..")||p.indexOf((char)92)>=0)return error(403,"Forbidden");String type=p.endsWith(".js")?"application/javascript":p.endsWith(".css")?"text/css":p.endsWith(".html")?"text/html":"application/octet-stream";try{return new WebResourceResponse(type,"UTF-8",200,"OK",new HashMap<String,String>(),getAssets().open("game"+p,android.content.res.AssetManager.ACCESS_STREAMING));}catch(IOException e){return error(404,"Not found");}}
 @Override public void onBackPressed(){if(web==null){super.onBackPressed();return;}web.evaluateJavascript("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'Escape'}))",null);}
 @Override protected void onPause(){super.onPause();if(web!=null)web.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){if(web!=null)web.destroy();super.onDestroy();}
}