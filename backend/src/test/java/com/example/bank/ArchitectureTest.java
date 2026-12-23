package com.example.bank;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import com.tngtech.archunit.base.DescribedPredicate;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;

/**
 * Keeps the feature-sliced structure honest, so a new feature can be added (or removed)
 * without touching the others. A new feature package is covered by these rules automatically.
 */
class ArchitectureTest {

    private static JavaClasses classes;

    @BeforeAll
    static void importClasses() {
        classes = new ClassFileImporter()
                .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages("com.example.bank");
    }

    @Test
    void featuresHaveNoCyclicDependencies() {
        slices().matching("com.example.bank.(*)..").should().beFreeOfCycles().check(classes);
    }

    @Test
    void commonCodeDoesNotDependOnAnyFeature() {
        DescribedPredicate<JavaClass> aFeature = JavaClass.Predicates.resideInAPackage("com.example.bank..")
                .and(JavaClass.Predicates.resideOutsideOfPackage("..common.."))
                .and(DescribedPredicate.not(JavaClass.Predicates.simpleName("BankApplication")))
                .as("a feature package");
        noClasses().that().resideInAPackage("..common..")
                .should().dependOnClassesThat(aFeature)
                .check(classes);
    }

    @Test
    void otherFeaturesGoThroughAccountServiceNotItsRepository() {
        noClasses().that().resideOutsideOfPackage("..accounts..")
                .should().dependOnClassesThat().haveSimpleNameEndingWith("AccountRepository")
                .because("other features must use the public AccountService")
                .check(classes);
    }

    @Test
    void persistenceAndControllersStayPrivateToTheirFeature() {
        classes().that().haveSimpleNameEndingWith("Repository")
                .or().haveSimpleNameEndingWith("Controller")
                .or().areAnnotatedWith(jakarta.persistence.Entity.class)
                .should().notBePublic()
                .because("a feature's public API is its *Service and *Request/*Response records only")
                .check(classes);
    }

    @Test
    void nothingDependsOnTheDemoDataLoader() {
        noClasses().that().resideOutsideOfPackage("..demodata..")
                .should().dependOnClassesThat().resideInAPackage("..demodata..")
                .because("demo data is a removable fixture")
                .check(classes);
    }
}
