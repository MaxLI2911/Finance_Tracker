package com.financetracker.dao;

import com.financetracker.model.Payment;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.AvailableSettings;
import org.hibernate.boot.Metadata;
import org.hibernate.boot.MetadataSources;
import org.hibernate.boot.registry.StandardServiceRegistryBuilder;
import org.hibernate.service.ServiceRegistry;

import java.util.HashMap;
import java.util.Map;

public final class HibernateUtil {
    private static SessionFactory sessionFactory;
    private static HikariDataSource hikariDataSource;

    public static SessionFactory buildSessionFactory() {
        if (sessionFactory != null) return sessionFactory;

        // Read from env or provide defaults
        String host = System.getenv().getOrDefault("PG_HOST", "127.0.0.1");
        String port = System.getenv().getOrDefault("PG_PORT", "5432");
        String db   = System.getenv().getOrDefault("PG_DB", "mydb");
        String user = System.getenv().getOrDefault("PG_USER", "myuser");
        String pass = System.getenv().getOrDefault("PG_PASS", "passwd");

        HikariConfig hikariConfig = new HikariConfig();
        hikariConfig.setJdbcUrl(String.format("jdbc:postgresql://%s:%s/%s", host, port, db));
        hikariConfig.setUsername(user);
        hikariConfig.setPassword(pass);
        hikariConfig.setMaximumPoolSize(10);
        hikariConfig.setPoolName("app-hikari-pool");

        hikariDataSource = new HikariDataSource(hikariConfig);

        Map<String,Object> settings = new HashMap<>();
        settings.put(AvailableSettings.JAKARTA_NON_JTA_DATASOURCE, hikariDataSource);
        // don't auto-update schema in production; use Flyway. For dev you may use "update" carefully.
        settings.put(AvailableSettings.HBM2DDL_AUTO, "validate");
        settings.put(AvailableSettings.SHOW_SQL, "false");
        settings.put(AvailableSettings.FORMAT_SQL, "true");
        settings.put(AvailableSettings.USE_SQL_COMMENTS, "false");

        ServiceRegistry serviceRegistry = new StandardServiceRegistryBuilder()
                .applySettings(settings)
                .build();

        MetadataSources sources = new MetadataSources(serviceRegistry);
        // register annotated entity classes
        sources.addAnnotatedClass(User.class);
        sources.addAnnotatedClass(Payment.class);
        sources.addAnnotatedClass(Tag.class);

        Metadata metadata = sources.getMetadataBuilder().build();
        sessionFactory = metadata.getSessionFactoryBuilder().build();
        return sessionFactory;
    }

    public static synchronized void shutdown() {
        // close SessionFactory first
        if (sessionFactory != null) {
            sessionFactory.close();
            sessionFactory = null;
        }
        // then close Hikari datasource (stops its threads)
        if (hikariDataSource != null) {
            hikariDataSource.close();
            hikariDataSource = null;
        }
    }
}
