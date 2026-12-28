package techdesk;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
public final class ApiClient {
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build();
    private final String base;
    private String token="";
    public ApiClient(String server){
        URI uri=URI.create(server.strip().replaceAll("/+$",""));
        if(uri.getHost()==null||!Set.of("http","https").contains(uri.getScheme())||uri.getUserInfo()!=null||uri.getQuery()!=null||uri.getFragment()!=null)throw new IllegalArgumentException("Escribe una dirección válida, p. ej. http://localhost:3000");
        base=uri.toString();
    }
    public Object request(String method,String path,Object payload)throws Exception{
        var builder=HttpRequest.newBuilder(URI.create(base+"/api/"+path)).timeout(Duration.ofSeconds(8)).header("Accept","application/json");
        if(!token.isEmpty())builder.header("Authorization","Bearer "+token);
        if(payload==null)builder.method(method,HttpRequest.BodyPublishers.noBody());else builder.header("Content-Type","application/json").method(method,HttpRequest.BodyPublishers.ofString(Json.stringify(payload)));
        var result=http.send(builder.build(),HttpResponse.BodyHandlers.ofString());
        Object data=Json.parse(result.body());
        if(result.statusCode()<200||result.statusCode()>=300){String error=String.valueOf(Json.obj(data).getOrDefault("error","Error de conexión"));throw new IllegalStateException(error);}
        return data;
    }
    public Map<String,Object> login(String email,String password)throws Exception{var result=Json.obj(request("POST","login",Map.of("email",email,"password",password)));token=(String)result.get("token");return Json.obj(result.get("user"));}
    public void logout()throws Exception{try{request("POST","logout",null);}finally{token="";}}
    public List<Map<String,Object>> tickets()throws Exception{return Json.objects(request("GET","tickets",null));}
    public Map<String,Object> detail(long id)throws Exception{return Json.obj(request("GET","tickets/"+id,null));}
    public List<Map<String,Object>> technicians()throws Exception{return Json.objects(request("GET","technicians",null));}
    public Map<String,Object> update(long id,Map<String,Object> data)throws Exception{return Json.obj(request("PATCH","tickets/"+id,data));}
    public Map<String,Object> create(Map<String,Object> data)throws Exception{return Json.obj(request("POST","tickets",data));}
}
