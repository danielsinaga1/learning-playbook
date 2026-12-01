package id.playbook.roadmap.refleksi;

import javax.annotation.processing.AbstractProcessor;
import javax.annotation.processing.RoundEnvironment;
import javax.annotation.processing.SupportedAnnotationTypes;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.Element;
import javax.lang.model.element.TypeElement;
import javax.tools.Diagnostic;
import java.util.Set;

/**
 * Annotation processor: berjalan DI DALAM javac, saat kompilasi, tanpa refleksi runtime.
 * Lombok, MapStruct, dan Dagger memakai mekanisme yang sama (Lombok juga memakai API internal javac).
 */
@SupportedAnnotationTypes("id.playbook.roadmap.refleksi.Anotasi.Sensitif")
public class PemeriksaSensitifProcessor extends AbstractProcessor {

    @Override
    public SourceVersion getSupportedSourceVersion() {
        return SourceVersion.latestSupported();
    }

    @Override
    public boolean process(Set<? extends TypeElement> anotasi, RoundEnvironment ronde) {
        for (Element e : ronde.getElementsAnnotatedWith(Anotasi.Sensitif.class)) {
            String tipe = e.asType().toString();
            if (!tipe.equals("java.lang.String")) {
                processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR,
                        "@Sensitif hanya untuk field String, bukan " + tipe, e);   // kompilasi gagal di baris ini
            }
        }
        return false;   // jangan "klaim" anotasinya; processor lain tetap boleh memprosesnya
    }
}
