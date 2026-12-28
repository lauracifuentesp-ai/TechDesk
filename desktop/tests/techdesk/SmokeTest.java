package techdesk;
import java.util.*;
public final class SmokeTest {
 public static void main(String[] args)throws Exception{
  ApiClient api=new ApiClient(args[0]);
  var user=api.login("tecnico@techdesk.test","DemoTec123");
  assert "technician".equals(user.get("role"));
  var initial=api.tickets();
  assert initial.size()>=3;
  var t=api.create(Map.of("title","Prueba escritorio","description","Conexión desde cliente Java","category","Hardware","location","Aula demo","priority","Media"));
  long id=((Number)t.get("id")).longValue();
  Map<String,Object> update=new LinkedHashMap<>();
  update.put("technician_id",2L);update.put("status","En proceso");update.put("note","Caso tomado desde escritorio");
  var result=api.update(id,update);assert "En proceso".equals(result.get("status"));
  var detail=api.detail(id);var history=Json.objects(detail.get("history"));
  assert history.stream().anyMatch(v->v.get("event").toString().contains("Caso tomado desde escritorio"));
  api.update(id,Map.of("status","Resuelta","note","Prueba completada"));
  api.logout();
  ApiClient admin=new ApiClient(args[0]);admin.login("admin@techdesk.test","DemoAdmin123");
  assert admin.tickets().stream().anyMatch(v->((Number)v.get("id")).longValue()==id&&"Resuelta".equals(v.get("status")));
  admin.logout();
  Object parsed=Json.parse(Json.stringify(Map.of("note","Texto: \"áéí\"\nsegunda línea","null-safe",List.of(1,2,3))));
  assert Json.obj(parsed).get("note").equals("Texto: \"áéí\"\nsegunda línea");
  System.out.println("OK: Cliente de escritorio Java conectado a la API, registro, asignación, resolución, historial y consulta por otro rol.");
 }
}
