package com.gdeb.pplscpj.backend.json;

public class BiMetallicRequestJson {
	
	private String techSheet;
	private String thickestDim;
	private String preHeat1;
	private String preHeat2;
	private String jiMaterial;
	private String jointType;
	private String wallThickness;
	private String preHeatNum;
	
	public BiMetallicRequestJson(String techSheet, String thickestDim, String preHeat1, String preHeat2,
			String jiMaterial, String jointType, String wallThickness, String preHeatNum) {
		this.techSheet = techSheet;
		this.thickestDim = thickestDim;
		this.preHeat1 = preHeat1;
		this.preHeat2 = preHeat2;
		this.jiMaterial = jiMaterial;
		this.jointType = jointType;
		this.wallThickness = wallThickness;
		this.preHeatNum = preHeatNum;
	}

	public String getTechSheet() {
		return techSheet;
	}

	public void setTechSheet(String techSheet) {
		this.techSheet = techSheet;
	}

	public String getThickestDim() {
		return thickestDim;
	}

	public void setThickestDim(String thickestDim) {
		this.thickestDim = thickestDim;
	}

	public String getPreHeat1() {
		return preHeat1;
	}

	public void setPreHeat1(String preHeat1) {
		this.preHeat1 = preHeat1;
	}

	public String getPreHeat2() {
		return preHeat2;
	}

	public void setPreHeat2(String preHeat2) {
		this.preHeat2 = preHeat2;
	}

	public String getJiMaterial() {
		return jiMaterial;
	}

	public void setJiMaterial(String jiMaterial) {
		this.jiMaterial = jiMaterial;
	}

	public String getJointType() {
		return jointType;
	}

	public void setJointType(String jointType) {
		this.jointType = jointType;
	}

	public String getWallThickness() {
		return wallThickness;
	}

	public void setWallThickness(String wallThickness) {
		this.wallThickness = wallThickness;
	}

	public String getPreHeatNum() {
		return preHeatNum;
	}

	public void setPreHeatNum(String preHeatNum) {
		this.preHeatNum = preHeatNum;
	}
	
	
	
}
