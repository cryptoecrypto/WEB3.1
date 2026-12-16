import java.awt.GraphicsEnvironment;

/**
 * Verificador Java da Colmeia, sem dependencias e somente leitura.
 * Nao instala nada, nao usa rede e nao executa binario nativo.
 * Uso em ambiente real com JDK: javac CrypyJavaCheck.java && java CrypyJavaCheck
 */
public final class CrypyJavaCheck {
    private CrypyJavaCheck() {
    }

    public static void main(String[] args) {
        System.out.println("CRYPY JAVA CHECK");
        System.out.println("java.version=" + System.getProperty("java.version"));
        System.out.println("java.vendor=" + System.getProperty("java.vendor"));
        System.out.println("java.home=" + System.getProperty("java.home"));
        System.out.println("os.name=" + System.getProperty("os.name"));
        System.out.println("os.arch=" + System.getProperty("os.arch"));
        System.out.println("headless=" + GraphicsEnvironment.isHeadless());
        System.out.println("estado=Java desktop/backend real; applet no navegador nao e usado");
    }
}
