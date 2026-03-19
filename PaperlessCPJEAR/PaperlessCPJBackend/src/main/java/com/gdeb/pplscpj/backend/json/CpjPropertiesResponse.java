package com.gdeb.pplscpj.backend.json;

public class CpjPropertiesResponse {

	private String ebdtwUrl;
	private String ebdtwEjbUrl;
	private String pmiUrl;
	private String kafkaUrl;

	public CpjPropertiesResponse(String ebdtwUrl, String ebdtwEjbUrl, String pmiUrl, String kafkaUrl) {
		this.ebdtwUrl = ebdtwUrl;
		this.ebdtwEjbUrl = ebdtwEjbUrl;
		this.pmiUrl = pmiUrl;
		this.kafkaUrl = kafkaUrl;
	}

	public String getEbdtwUrl() {
		return ebdtwUrl;
	}

	public void setEbdtwUrl(String ebdtwUrl) {
		this.ebdtwUrl = ebdtwUrl;
	}

	public String getEbdtwEjbUrl() {
		return ebdtwEjbUrl;
	}

	public void setEbdtwEjbUrl(String ebdtwEjbUrl) {
		this.ebdtwEjbUrl = ebdtwEjbUrl;
	}

	public String getPmiUrl() {
		return pmiUrl;
	}

	public void setPmiUrl(String pmiUrl) {
		this.pmiUrl = pmiUrl;
	}

	public String getKafkaUrl() {
		return kafkaUrl;
	}

	public void setKafkaUrl(String kafkaUrl) {
		this.kafkaUrl = kafkaUrl;
	}
}
