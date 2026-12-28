package co.edu.techdesk.mobile;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;
import java.net.URI;
import java.net.URISyntaxException;

/**
 * Cliente Android instalable. Aloja la interfaz móvil de TechDesk en una WebView
 * restringida al origen configurado. La API y la base de datos permanecen en el servidor.
 */
public class MainActivity extends Activity {
    private static final int GREEN=Color.rgb(23,109,104);
    private static final int DARK=Color.rgb(25,60,61);
    private static final int BG=Color.rgb(247,249,250);
    private WebView web;
    private LinearLayout root;
    private ProgressBar progress;
    private TextView error;
    private URI origin;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        String previous=getPreferences(MODE_PRIVATE).getString("server","");
        showConnection(previous.isEmpty()?"http://10.0.2.2:3000":previous);
    }

    private int dp(int size){return (int)(size*getResources().getDisplayMetrics().density+.5f);}
    private TextView text(String value,int size,int color,boolean bold){
        TextView v=new TextView(this);v.setText(value);v.setTextSize(size);v.setTextColor(color);
        if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;
    }
    private LinearLayout vertical(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.VERTICAL);x.setBackgroundColor(BG);return x;}
    private void addSpace(LinearLayout x,int height){View v=new View(this);x.addView(v,new LinearLayout.LayoutParams(1,dp(height)));}
    private Button button(String title,boolean primary){Button b=new Button(this);b.setText(title);b.setAllCaps(false);b.setTextColor(primary?Color.WHITE:GREEN);if(primary)b.setBackgroundTintList(android.content.res.ColorStateList.valueOf(GREEN));return b;}

    private void showConnection(String value){
        if(web!=null){web.stopLoading();if(web.getParent() instanceof ViewGroup)((ViewGroup)web.getParent()).removeView(web);web.destroy();web=null;}
        origin=null;
        ScrollView scroll=new ScrollView(this);LinearLayout box=vertical();box.setPadding(dp(24),dp(28),dp(24),dp(24));scroll.addView(box);
        box.addView(text("TD  TechDesk",27,GREEN,true));addSpace(box,18);
        box.addView(text("Conectar al servidor",23,DARK,true));addSpace(box,8);
        box.addView(text("Escribe la dirección del equipo que ejecuta TechDesk. El dispositivo debe tener acceso a esa red.",15,Color.DKGRAY,false));addSpace(box,21);
        box.addView(text("Dirección",13,DARK,true));
        EditText input=new EditText(this);input.setSingleLine(true);input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_URI);input.setText(value);input.setHint("http://192.168.1.10:3000");box.addView(input);
        addSpace(box,8);
        TextView hint=text("En el emulador Android usa http://10.0.2.2:3000. En un teléfono físico utiliza la IP local de tu servidor.",13,Color.DKGRAY,false);box.addView(hint);addSpace(box,22);
        TextView feedback=text("",13,Color.rgb(158,48,45),false);
        Button enter=button("Conectar",true);box.addView(enter,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,dp(52)));box.addView(feedback);
        enter.setOnClickListener(v->{try{URI address=normalize(input.getText().toString());getPreferences(MODE_PRIVATE).edit().putString("server",address.toString()).apply();showClient(address);}catch(Exception ex){feedback.setText("Dirección inválida. Usa una IP privada con http:// o una URL segura https://.");}});
        setContentView(scroll);
    }

    /**
     * HTTP se admite únicamente para demostración en red local. HTTPS puede ser
     * configurado cuando se despliegue el servidor con un certificado válido.
     */
    private URI normalize(String input)throws URISyntaxException{
        URI x=new URI(input.trim());
        String host=x.getHost();
        if(host==null||x.getUserInfo()!=null||x.getQuery()!=null||x.getFragment()!=null||!(x.getPath()==null||x.getPath().isEmpty()||x.getPath().equals("/")))throw new IllegalArgumentException();
        if(!"https".equalsIgnoreCase(x.getScheme())&&!("http".equalsIgnoreCase(x.getScheme())&&privateHost(host)))throw new IllegalArgumentException();
        if(x.getPort()==0||x.getPort()>65535)throw new IllegalArgumentException();
        return new URI(x.getScheme().toLowerCase(java.util.Locale.ROOT),null,host,x.getPort(),null,null,null);
    }
    private boolean privateHost(String h){
        if(h.equalsIgnoreCase("localhost")||h.equals("127.0.0.1"))return true;
        String[] parts=h.split("\\.");if(parts.length!=4)return false;
        try{int[] a=new int[4];for(int i=0;i<4;i++){if(!parts[i].matches("[0-9]{1,3}"))return false;a[i]=Integer.parseInt(parts[i]);if(a[i]>255)return false;}
            return a[0]==10||(a[0]==192&&a[1]==168)||(a[0]==172&&a[1]>=16&&a[1]<=31);
        }catch(NumberFormatException e){return false;}
    }
    private int port(URI x){return x.getPort()!=-1?x.getPort():("https".equalsIgnoreCase(x.getScheme())?443:80);}
    private boolean allowed(String url){
        try{URI u=new URI(url);return origin!=null&&u.getUserInfo()==null&&origin.getScheme().equalsIgnoreCase(u.getScheme())&&origin.getHost().equalsIgnoreCase(u.getHost())&&port(origin)==port(u);}
        catch(Exception e){return false;}
    }
    private void showClient(URI address){
        origin=address;root=vertical();
        LinearLayout bar=new LinearLayout(this);bar.setOrientation(LinearLayout.HORIZONTAL);bar.setGravity(Gravity.CENTER_VERTICAL);bar.setBackgroundColor(DARK);bar.setPadding(dp(8),dp(3),dp(8),dp(3));
        TextView title=text("Aplicación móvil",14,Color.WHITE,true);bar.addView(title,new LinearLayout.LayoutParams(0,dp(46),1));title.setGravity(Gravity.CENTER_VERTICAL);title.setPadding(dp(5),0,0,0);
        Button change=button("Servidor",false);change.setTextColor(Color.WHITE);bar.addView(change);change.setOnClickListener(v->{String before=origin.toString();new AlertDialog.Builder(this).setTitle("Cambiar servidor").setMessage("Se cerrará la vista actual.").setPositiveButton("Cambiar",(d,w)->showConnection(before)).setNegativeButton("Cancelar",null).show();});root.addView(bar);
        progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);root.addView(progress,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,dp(3)));
        error=text("",14,Color.rgb(158,48,45),false);error.setPadding(dp(12),dp(8),dp(12),dp(8));error.setVisibility(View.GONE);root.addView(error);
        web=new WebView(this);WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !allowed(request.getUrl().toString());}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){if(allowed(req.getUrl().toString()))return null;return new WebResourceResponse("text/plain","UTF-8",new java.io.ByteArrayInputStream(new byte[0]));}
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap favicon){progress.setVisibility(View.VISIBLE);error.setVisibility(View.GONE);}
            @Override public void onPageFinished(WebView view,String url){progress.setVisibility(View.GONE);}
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError e){if(request.isForMainFrame()){error.setText("No se pudo acceder a TechDesk. Comprueba que el servidor está activo y la dirección es correcta.");error.setVisibility(View.VISIBLE);progress.setVisibility(View.GONE);}}
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response){if(request.isForMainFrame()){error.setText("El servidor respondió con un error. Verifica que tenga instalada la interfaz móvil de TechDesk.");error.setVisibility(View.VISIBLE);progress.setVisibility(View.GONE);}}
            // No se sobreescribe la validación TLS por defecto.
        });
        web.setWebChromeClient(new WebChromeClient(){@Override public void onProgressChanged(WebView view,int n){progress.setProgress(n);progress.setVisibility(n>=100?View.GONE:View.VISIBLE);}});
        root.addView(web,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,0,1));setContentView(root);web.loadUrl(origin.toString()+"/mobile/");
    }

    @Override public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else if(web!=null){String previous=origin.toString();showConnection(previous);}else super.onBackPressed();}
    @Override protected void onDestroy(){if(web!=null)web.destroy();super.onDestroy();}
}
