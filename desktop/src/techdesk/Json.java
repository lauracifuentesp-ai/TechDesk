package techdesk;
import java.util.*;
/** Pequeño codec JSON sin bibliotecas externas. */
public final class Json {
    private final String s; private int i;
    private Json(String s){this.s=s;}
    public static Object parse(String s){Json p=new Json(s);Object o=p.value();p.ws();if(p.i!=s.length())throw new IllegalArgumentException("JSON inválido");return o;}
    private void ws(){while(i<s.length()&&Character.isWhitespace(s.charAt(i)))i++;}
    private char next(){if(i>=s.length())throw new IllegalArgumentException("JSON incompleto");return s.charAt(i++);}
    private boolean take(char c){ws();if(i<s.length()&&s.charAt(i)==c){i++;return true;}return false;}
    private void expect(char c){if(!take(c))throw new IllegalArgumentException("Se esperaba "+c);}
    private Object value(){
        ws();if(i>=s.length())throw new IllegalArgumentException("JSON vacío");char c=s.charAt(i);
        if(c=='"')return string();
        if(c=='{'){i++;Map<String,Object> m=new LinkedHashMap<>();if(take('}'))return m;do{ws();String k=string();expect(':');m.put(k,value());}while(take(','));expect('}');return m;}
        if(c=='['){i++;List<Object>a=new ArrayList<>();if(take(']'))return a;do{a.add(value());}while(take(','));expect(']');return a;}
        if(s.startsWith("true",i)){i+=4;return true;}if(s.startsWith("false",i)){i+=5;return false;}if(s.startsWith("null",i)){i+=4;return null;}
        int start=i;while(i<s.length()&&"-+0123456789.eE".indexOf(s.charAt(i))>=0)i++;if(start==i)throw new IllegalArgumentException("JSON inválido");String n=s.substring(start,i);if(n.matches("-?\\d+"))return Long.valueOf(n);return Double.valueOf(n);
    }
    private String string(){expect('"');StringBuilder b=new StringBuilder();while(true){char c=next();if(c=='"')return b.toString();if(c=='\\'){char e=next();switch(e){case '"','\\','/'->b.append(e);case 'b'->b.append('\b');case 'f'->b.append('\f');case 'n'->b.append('\n');case 'r'->b.append('\r');case 't'->b.append('\t');case 'u'->{b.append((char)Integer.parseInt(s.substring(i,i+4),16));i+=4;}default->throw new IllegalArgumentException("Escape inválido");}}else b.append(c);}}
    public static String stringify(Object v){
        if(v==null)return "null";
        if(v instanceof String s){StringBuilder b=new StringBuilder("\"");for(char c:s.toCharArray()){switch(c){case '"'->b.append("\\\"");case '\\'->b.append("\\\\");case '\n'->b.append("\\n");case '\r'->b.append("\\r");case '\t'->b.append("\\t");default->{if(c<32)b.append(String.format("\\u%04x",(int)c));else b.append(c);}}}return b.append('"').toString();}
        if(v instanceof Number||v instanceof Boolean)return v.toString();
        if(v instanceof Map<?,?> m){List<String>a=new ArrayList<>();for(var e:m.entrySet())a.add(stringify(e.getKey().toString())+":"+stringify(e.getValue()));return "{"+String.join(",",a)+"}";}
        if(v instanceof Collection<?> xs){List<String>a=new ArrayList<>();for(Object x:xs)a.add(stringify(x));return "["+String.join(",",a)+"]";}
        throw new IllegalArgumentException("Tipo no admitido");
    }
    @SuppressWarnings("unchecked") public static Map<String,Object> obj(Object x){return (Map<String,Object>)x;}
    @SuppressWarnings("unchecked") public static List<Map<String,Object>> objects(Object x){return (List<Map<String,Object>>)x;}
}
