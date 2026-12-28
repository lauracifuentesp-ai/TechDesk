package techdesk;
import javax.swing.*;
import javax.swing.border.*;
import javax.swing.event.*;
import javax.swing.table.*;
import java.awt.*;
import java.awt.event.*;
import java.util.*;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.function.Consumer;

public final class TechDeskDesktop {
    private static final Color TEAL=new Color(23,109,104), DARK=new Color(25,60,61), BG=new Color(245,247,249), MUTED=new Color(94,111,121), BORDER=new Color(225,231,234), INK=new Color(29,41,54);
    private static final String[] PRIORITIES={"Baja","Media","Alta","Crítica"}, CATEGORIES={"Hardware","Software","Redes","Cuentas y accesos","Otros"};
    private final JFrame frame=new JFrame("TechDesk – Escritorio");
    private final CardLayout cards=new CardLayout();
    private final JPanel root=new JPanel(cards);
    private final JTextField server=new JTextField("http://localhost:3000",24), email=new JTextField(24);
    private final JPasswordField password=new JPasswordField(24);
    private final JButton login=button("Ingresar",true), logout=button("Cerrar sesión",false), refresh=button("Actualizar",false), details=button("Ver detalle",true), create=button("+ Nueva solicitud",false);
    private final JLabel account=label("",14,true), notice=label(" ",13,false), count=label("0 solicitudes",21,true);
    private final JTextField search=new JTextField(18);
    private final JComboBox<String> filter=new JComboBox<>(new String[]{"Todos los estados","Abierta","En proceso","Resuelta","Cerrada"});
    private final DefaultTableModel model=new DefaultTableModel(new String[]{"Código","Asunto","Ubicación","Prioridad","Estado","Técnico"},0){public boolean isCellEditable(int r,int c){return false;}};
    private final JTable table=new JTable(model);
    private final List<Map<String,Object>> visible=new ArrayList<>();
    private List<Map<String,Object>> tickets=List.of();
    private ApiClient api;
    private Map<String,Object> user;
    private boolean busy;
    public static void main(String[] args){SwingUtilities.invokeLater(()->{try{UIManager.setLookAndFeel(UIManager.getCrossPlatformLookAndFeelClassName());}catch(Exception ignored){}new TechDeskDesktop().show();});}
    private static JLabel label(String text,int size,boolean bold){JLabel l=new JLabel(text);l.putClientProperty("html.disable",true);l.setFont(new Font(Font.SANS_SERIF,bold?Font.BOLD:Font.PLAIN,size));l.setForeground(INK);return l;}
    private static JButton button(String text,boolean primary){JButton b=new JButton(text);b.setFont(new Font(Font.SANS_SERIF,Font.BOLD,13));b.setBackground(primary?TEAL:Color.WHITE);b.setForeground(primary?Color.WHITE:DARK);b.setFocusPainted(false);b.setOpaque(true);b.setBorder(new CompoundBorder(new LineBorder(primary?TEAL:BORDER,1,true),new EmptyBorder(9,14,9,14)));return b;}
    private static JPanel panel(LayoutManager layout,Color color){JPanel p=new JPanel(layout);p.setBackground(color);return p;}
    private static JPanel vertical(Color color){JPanel p=panel(new BorderLayout(),color);p.setLayout(new BoxLayout(p,BoxLayout.Y_AXIS));return p;}
    private static JPanel flow(){return panel(new FlowLayout(FlowLayout.LEFT,9,0),BG);}
    private static String text(Map<String,Object> m,String key){return Objects.toString(m.get(key),"");}
    private static long number(Object value){return ((Number)value).longValue();}
    private static JLabel muted(String value){JLabel l=label(value,13,false);l.setForeground(MUTED);return l;}
    private static void addField(JPanel p,String title,JComponent input){JLabel l=label(title,12,true);l.setAlignmentX(Component.LEFT_ALIGNMENT);input.setAlignmentX(Component.LEFT_ALIGNMENT);if(input instanceof JTextField||input instanceof JComboBox)input.setMaximumSize(new Dimension(Integer.MAX_VALUE,32));p.add(l);p.add(Box.createVerticalStrut(5));p.add(input);p.add(Box.createVerticalStrut(12));}
    private static JTextArea area(String text,int rows){JTextArea a=new JTextArea(text,rows,40);a.setFont(new Font(Font.SANS_SERIF,Font.PLAIN,13));a.setLineWrap(true);a.setWrapStyleWord(true);return a;}
    private void show(){
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);frame.setMinimumSize(new Dimension(740,540));frame.setSize(1080,680);frame.setLocationRelativeTo(null);
        root.add(loginPage(),"login");root.add(mainPage(),"main");frame.setContentPane(root);cards.show(root,"login");frame.setVisible(true);
    }
    private JPanel loginPage(){
        JPanel page=panel(new GridBagLayout(),BG);
        JPanel box=vertical(Color.WHITE);box.setBorder(new CompoundBorder(new LineBorder(BORDER),new EmptyBorder(28,36,32,36)));box.setPreferredSize(new Dimension(440,440));
        JLabel brand=label("TD  TechDesk",26,true);brand.setForeground(TEAL);brand.setAlignmentX(Component.LEFT_ALIGNMENT);box.add(brand);box.add(Box.createVerticalStrut(8));
        JLabel title=label("Mesa de servicio · Escritorio",17,true);title.setAlignmentX(Component.LEFT_ALIGNMENT);box.add(title);box.add(Box.createVerticalStrut(22));
        addField(box,"Dirección del servidor",server);addField(box,"Correo electrónico",email);addField(box,"Contraseña",password);
        login.setAlignmentX(Component.LEFT_ALIGNMENT);login.setMaximumSize(new Dimension(Integer.MAX_VALUE,38));box.add(login);box.add(Box.createVerticalStrut(9));
        JButton example=button("Usar cuenta de técnico de prueba",false);example.setAlignmentX(Component.LEFT_ALIGNMENT);example.addActionListener(x->{email.setText("tecnico@techdesk.test");password.setText("DemoTec123");});box.add(example);
        login.addActionListener(e->signIn());password.addActionListener(e->signIn());page.add(box);return page;
    }
    private JPanel mainPage(){
        JPanel page=panel(new BorderLayout(0,0),BG);
        JPanel top=panel(new BorderLayout(10,0),DARK);top.setBorder(new EmptyBorder(18,24,18,24));
        JLabel brand=label("TD  TechDesk  |  Escritorio",21,true);brand.setForeground(Color.WHITE);account.setForeground(Color.WHITE);top.add(brand,BorderLayout.WEST);
        JPanel right=panel(new FlowLayout(FlowLayout.RIGHT,12,0),DARK);right.add(account);right.add(logout);top.add(right,BorderLayout.EAST);page.add(top,BorderLayout.NORTH);
        JPanel body=panel(new BorderLayout(0,15),BG);body.setBorder(new EmptyBorder(24,24,16,24));
        JPanel heading=panel(new BorderLayout(),BG);JPanel titles=vertical(BG);titles.add(count);titles.add(muted("Gestión y seguimiento de solicitudes"));heading.add(titles,BorderLayout.WEST);
        JPanel actions=panel(new FlowLayout(FlowLayout.RIGHT,9,0),BG);actions.add(create);actions.add(refresh);heading.add(actions,BorderLayout.EAST);
        JPanel north=vertical(BG);north.add(heading);north.add(Box.createVerticalStrut(17));JPanel controls=flow();controls.add(muted("Buscar"));controls.add(search);controls.add(filter);north.add(controls);body.add(north,BorderLayout.NORTH);
        table.setFont(new Font(Font.SANS_SERIF,Font.PLAIN,13));table.setRowHeight(34);table.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);table.setGridColor(BORDER);table.setShowVerticalLines(false);table.setFillsViewportHeight(true);table.setSelectionBackground(new Color(224,241,236));table.setSelectionForeground(INK);
        table.getTableHeader().setFont(new Font(Font.SANS_SERIF,Font.BOLD,12));table.getTableHeader().setBackground(new Color(232,239,241));
        table.setDefaultRenderer(Object.class,new DefaultTableCellRenderer(){public Component getTableCellRendererComponent(JTable t,Object v,boolean s,boolean f,int row,int col){super.getTableCellRendererComponent(t,v,s,f,row,col);putClientProperty("html.disable",true);setBorder(new EmptyBorder(3,9,3,9));if(!s)setBackground(row%2==0?Color.WHITE:new Color(249,251,252));setForeground(INK);if(col==4&&!s){setForeground("Resuelta".equals(v)||"Cerrada".equals(v)?TEAL:MUTED);}return this;}});
        int[] widths={78,280,140,100,110,170};for(int i=0;i<widths.length;i++)table.getColumnModel().getColumn(i).setPreferredWidth(widths[i]);
        JScrollPane scroll=new JScrollPane(table);scroll.setBorder(new LineBorder(BORDER));body.add(scroll,BorderLayout.CENTER);
        JPanel bottom=panel(new BorderLayout(),BG);notice.setForeground(MUTED);bottom.add(notice,BorderLayout.CENTER);bottom.add(details,BorderLayout.EAST);body.add(bottom,BorderLayout.SOUTH);page.add(body,BorderLayout.CENTER);
        search.getDocument().addDocumentListener(new DocumentListener(){public void changedUpdate(DocumentEvent e){render();}public void insertUpdate(DocumentEvent e){render();}public void removeUpdate(DocumentEvent e){render();}});
        filter.addActionListener(e->render());refresh.addActionListener(e->load());create.addActionListener(e->createTicket());details.addActionListener(e->openDetail());
        table.addMouseListener(new MouseAdapter(){public void mouseClicked(MouseEvent e){if(e.getClickCount()==2&&table.getSelectedRow()>=0)openDetail();}});
        logout.addActionListener(e->run(()->{api.logout();return null;},x->{user=null;tickets=List.of();render();cards.show(root,"login");password.setText("");}));return page;
    }
    private <T> void run(Callable<T> work,Consumer<T> success){
        if(busy)return;busy=true;for(JButton b:List.of(login,refresh,details,create,logout))b.setEnabled(false);notice.setText("Conectando con el servidor…");frame.setCursor(Cursor.getPredefinedCursor(Cursor.WAIT_CURSOR));
        new SwingWorker<T,Void>(){protected T doInBackground() throws Exception{return work.call();}protected void done(){busy=false;for(JButton b:List.of(login,refresh,details,create,logout))b.setEnabled(true);frame.setCursor(Cursor.getDefaultCursor());notice.setText(" ");try{success.accept(get());}catch(Exception e){Throwable cause=e.getCause()!=null?e.getCause():e;String msg=Objects.toString(cause.getMessage(),"No se pudo conectar. Verifica que el servidor esté activo.");JOptionPane.showMessageDialog(frame,msg,"TechDesk",JOptionPane.WARNING_MESSAGE);}}}.execute();
    }
    private void signIn(){
        String address=server.getText(),mail=email.getText(),secret=new String(password.getPassword());
        run(()->{ApiClient candidate=new ApiClient(address);Map<String,Object> profile=candidate.login(mail,secret);return new Session(candidate,profile);},s->{api=s.api();user=s.profile();String role=switch(text(user,"role")){case "admin"->"Administrador";case "technician"->"Técnico";default->"Solicitante";};account.setText(text(user,"name")+" · "+role);password.setText("");cards.show(root,"main");load();});
    }
    private record Session(ApiClient api,Map<String,Object> profile){}
    private void load(){run(()->api.tickets(),list->{tickets=list;render();notice.setText("Solicitudes sincronizadas con el servidor.");});}
    private void render(){
        String q=search.getText().toLowerCase(Locale.ROOT).strip(),state=Objects.toString(filter.getSelectedItem(),"Todos los estados");model.setRowCount(0);visible.clear();
        for(var t:tickets){String hay=(text(t,"title")+" "+text(t,"location")+" "+text(t,"category")+" "+number(t.get("id"))).toLowerCase(Locale.ROOT);
            if(!hay.contains(q)||(!"Todos los estados".equals(state)&&!state.equals(text(t,"status"))))continue;
            visible.add(t);model.addRow(new Object[]{"TD-"+String.format("%04d",number(t.get("id"))),text(t,"title"),text(t,"location"),text(t,"priority"),text(t,"status"),t.get("technician_name")==null?"Sin asignar":text(t,"technician_name")});
        }count.setText(visible.size()+" solicitudes");
    }
    private void createTicket(){
        if(user==null)return;JPanel p=vertical(Color.WHITE);JTextField title=new JTextField(),location=new JTextField();JTextArea desc=area("",4);JComboBox<String> category=new JComboBox<>(CATEGORIES),priority=new JComboBox<>(PRIORITIES);priority.setSelectedItem("Media");addField(p,"Asunto",title);addField(p,"Descripción",new JScrollPane(desc));addField(p,"Categoría",category);addField(p,"Prioridad",priority);addField(p,"Ubicación",location);
        if(JOptionPane.showConfirmDialog(frame,p,"Nueva solicitud",JOptionPane.OK_CANCEL_OPTION,JOptionPane.PLAIN_MESSAGE)==JOptionPane.OK_OPTION){
            var payload=Map.of("title",title.getText(),"description",desc.getText(),"category",category.getSelectedItem(),"priority",priority.getSelectedItem(),"location",location.getText());run(()->api.create(payload),t->{notice.setText("Solicitud registrada.");load();});
        }
    }
    private record Detail(Map<String,Object> data,List<Map<String,Object>> techs){}
    private void openDetail(){
        int selected=table.getSelectedRow();if(selected<0||selected>=visible.size()){JOptionPane.showMessageDialog(frame,"Selecciona primero una solicitud.");return;}
        long id=number(visible.get(selected).get("id"));
        run(()->new Detail(api.detail(id),text(user,"role").equals("requester")?List.of():api.technicians()),d->detailDialog(id,d));
    }
    private record Option(Long id,String label){public String toString(){return label;}}
    private void detailDialog(long id,Detail d){
        Map<String,Object> t=Json.obj(d.data().get("ticket"));List<Map<String,Object>> log=Json.objects(d.data().get("history"));String role=text(user,"role"),current=text(t,"status");long uid=number(user.get("id"));
        Long tech=t.get("technician_id")==null?null:number(t.get("technician_id"));
        boolean editable=!role.equals("requester")&&!current.equals("Cerrada")&&(role.equals("admin")||tech==null||tech==uid);
        JPanel p=vertical(Color.WHITE);p.setBorder(new EmptyBorder(5,5,5,5));p.setPreferredSize(new Dimension(480,editable?510:390));
        JLabel title=label(text(t,"title"),16,true);title.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(title);p.add(Box.createVerticalStrut(4));
        JLabel meta=muted(text(t,"requester_name")+" | "+text(t,"category")+" | "+text(t,"location"));meta.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(meta);p.add(Box.createVerticalStrut(8));
        JTextArea description=area(text(t,"description"),3);description.setEditable(false);JScrollPane ds=new JScrollPane(description);ds.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(ds);p.add(Box.createVerticalStrut(10));
        JComboBox<String> status=new JComboBox<>(switch(current){case "Abierta"->new String[]{"Abierta","En proceso","Cerrada"};case "En proceso"->new String[]{"En proceso","Abierta","Resuelta"};case "Resuelta"->new String[]{"Resuelta","En proceso","Cerrada"};default->new String[]{"Cerrada"};});
        JComboBox<String> priority=new JComboBox<>(PRIORITIES);priority.setSelectedItem(text(t,"priority"));List<Option> opts=new ArrayList<>();opts.add(new Option(null,"Sin asignar"));for(var technician:d.techs()){long tid=number(technician.get("id"));if(role.equals("admin")||tid==uid)opts.add(new Option(tid,text(technician,"name")));}
        JComboBox<Option> assignee=new JComboBox<>(opts.toArray(new Option[0]));for(int i=0;i<opts.size();i++)if(Objects.equals(opts.get(i).id(),tech))assignee.setSelectedIndex(i);
        JTextArea note=area("",2);
        if(editable){JPanel fields=panel(new GridLayout(1,3,8,0),Color.WHITE);for(var item:List.of(status,priority,assignee)){JPanel cell=vertical(Color.WHITE);String fieldName=item==status?"Estado":item==priority?"Prioridad":"Técnico";addField(cell,fieldName,item);fields.add(cell);}fields.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(fields);addField(p,"Nota de seguimiento",new JScrollPane(note));}
        else {JLabel read=muted("Estado: "+current+" | Prioridad: "+text(t,"priority")+" | Técnico: "+(t.get("technician_name")==null?"Sin asignar":text(t,"technician_name")));read.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(read);p.add(Box.createVerticalStrut(8));}
        JLabel history=label("Historial de actividad",13,true);history.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(history);StringBuilder logText=new StringBuilder();for(var h:log)logText.append(text(h,"event")).append("\n").append(text(h,"actor_name")).append(" · ").append(text(h,"created_at")).append("\n\n");JTextArea logArea=area(logText.toString(),5);logArea.setEditable(false);logArea.setCaretPosition(0);JScrollPane historyScroll=new JScrollPane(logArea);historyScroll.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(historyScroll);
        Object[] buttons=editable?new String[]{"Guardar cambios","Cerrar"}:new String[]{"Cerrar"};int answer=JOptionPane.showOptionDialog(frame,p,"Solicitud TD-"+String.format("%04d",id),JOptionPane.DEFAULT_OPTION,JOptionPane.PLAIN_MESSAGE,null,buttons,buttons[0]);
        if(editable&&answer==0){Map<String,Object> payload=new LinkedHashMap<>();payload.put("status",status.getSelectedItem());payload.put("priority",priority.getSelectedItem());payload.put("technician_id",((Option)assignee.getSelectedItem()).id());payload.put("note",note.getText());run(()->api.update(id,payload),r->{load();});}
    }
}
