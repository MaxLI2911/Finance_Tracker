package com.financetracker.dao;

import com.financetracker.model.Payment;
import com.financetracker.model.Tag;
import org.hibernate.SessionFactory;

import java.util.List;
import java.util.Optional;

public class TagDao extends BaseDao {
    public TagDao(SessionFactory sf) { super(sf); }

    public Tag create(Tag t) {
        return tx(sess -> { sess.persist(t); return t; });
    }

    public Optional<Tag> findById(Long id) {
        return tx(sess -> Optional.ofNullable(sess.find(Tag.class, id)));
    }

    public Optional<Tag> findByName(String name) {
        return tx(sess -> sess.createQuery("FROM Tag t WHERE t.name = :n", Tag.class)
                .setParameter("n", name)
                .uniqueResultOptional());
    }

    public List<Tag> listAll() {
        return tx(sess -> sess.createQuery("FROM Tag t ORDER BY t.name", Tag.class).list());
    }
}
