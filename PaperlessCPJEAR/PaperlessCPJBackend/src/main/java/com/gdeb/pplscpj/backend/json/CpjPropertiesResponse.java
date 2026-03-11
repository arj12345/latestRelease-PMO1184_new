package com.gdeb.pplscpj.backend.json;

public class CpjPropertiesResponse {

	private String ebdtwUrl;
	private String pmiUrl;
	private String kafkaUrl;

	public CpjPropertiesResponse(String ebdtwUrl, String pmiUrl, String kafkaUrl) {
		this.ebdtwUrl = ebdtwUrl;
		this.pmiUrl = pmiUrl;
		this.kafkaUrl = kafkaUrl;
	}

	public String getEbdtwUrl() {
		return ebdtwUrl;
	}

	public void setEbdtwUrl(String ebdtwUrl) {
		this.ebdtwUrl = ebdtwUrl;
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
