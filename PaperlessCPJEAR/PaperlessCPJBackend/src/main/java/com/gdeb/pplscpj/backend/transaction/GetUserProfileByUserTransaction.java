package com.gdeb.pplscpj.backend.transaction;

import com.gdeb.chason.Chason;
import com.gdeb.pplscpj.backend.json.SimpleResponse;
import com.gdeb.pplscpj.backend.ldap.ActiveDirectoryConnection;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import javax.ejb.SessionContext;
import javax.persistence.EntityManager;
import javax.ws.rs.BadRequestException;
import java.util.Map;

public class GetUserProfileByUserTransaction extends Transaction {

    private String userName;
    private ActiveDirectoryConnection ad;
    private Map<String, String> userAttrs;

    private static final Logger log = LogManager.getLogger(GetUserProfileByUserTransaction.class);

    public GetUserProfileByUserTransaction(EntityManager em, SessionContext sc, ActiveDirectoryConnection ad, String userName) {
        super(em, sc);
        this.ad = ad;
        this.userName = userName;
    }

    @Override
    public void execute() {
        try {
            String searchFilter = "(&(name=" + userName + ")(objectClass=user))";

            userAttrs = ad.getUserAttributes(searchFilter);
        }  catch (Throwable e) {
            log.error(e, e);
            if (e.getMessage().contains("Error communicating with Active Directory")) {
                throw new BadRequestException("Not found user badge: " + userName);
            }
            throw new BadRequestException(e.getMessage());
        }
    }

    @Override
    public String getOutput() {
        return Chason.toString((new SimpleResponse(true, GENERIC_SUCCESS, Chason.convert(userAttrs))).generateJson());
    }

}
