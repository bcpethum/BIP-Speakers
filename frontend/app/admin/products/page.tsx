"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL, productImageUrl } from "../../../lib/api";
import type { Product } from "../../../types";

type ProductForm = Pick<Product, "name" | "shortDescription" | "description" | "price" | "currency" | "stock" | "image" | "isActive">;

const emptyProduct: ProductForm = {
	name: "",
	shortDescription: "",
	description: "",
	price: 0,
	currency: "LKR",
	stock: 0,
	image: "",
	isActive: true,
};

export default function AdminProducts() {
	const [products, setProducts] = useState<Product[]>([]);
	const [token, setToken] = useState<string | null>(null);
	const [form, setForm] = useState<ProductForm>(emptyProduct);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [image, setImage] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [deleteError, setDeleteError] = useState("");
	const [deleteNotice, setDeleteNotice] = useState("");
	const [productToDelete, setProductToDelete] = useState<Product | null>(null);

	useEffect(() => {
		const storedToken = localStorage.getItem("bip_admin_token");
		if (!storedToken) {
			window.location.href = "/admin/login";
			return;
		}
		setToken(storedToken);
	}, []);

	useEffect(() => {
		if (!imagePreview) return;
		return () => URL.revokeObjectURL(imagePreview);
	}, [imagePreview]);

	async function loadProducts(currentToken: string) {
		setLoading(true);
		try {
			const response = await fetch(`${API_URL}/admin/products`, {
				headers: { Authorization: `Bearer ${currentToken}` },
				cache: "no-store",
			});
			if (response.status === 401) {
				localStorage.removeItem("bip_admin_token");
				window.location.href = "/admin/login";
				return;
			}
			const body = await response.json();
			if (!response.ok) throw new Error(body.message || "Unable to load products");
			setProducts(body.data || []);
		} catch (loadError) {
			setError(loadError instanceof Error ? loadError.message : "Unable to load products");
		} finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		if (token) void loadProducts(token);
	}, [token]);

	function startEditing(product: Product) {
		setEditingId(product.id);
		setForm({
			name: product.name,
			shortDescription: product.shortDescription,
			description: product.description,
			price: product.price,
			currency: product.currency,
			stock: product.stock,
			image: product.image,
			isActive: product.isActive,
		});
		setImage(null);
		setImagePreview(null);
		setError("");
		setNotice("");
		window.scrollTo({ top: 0, behavior: "smooth" });
	}

	function resetForm() {
		setEditingId(null);
		setForm(emptyProduct);
		setImage(null);
		setImagePreview(null);
		setError("");
		setNotice("");
	}

	async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!token) return;
		setSaving(true);
		setError("");
		setNotice("");

		const data = new FormData(event.currentTarget);
		data.set("isActive", String(form.isActive));
		if (image) data.set("image", image);
		else data.delete("image");

		try {
			const response = await fetch(`${API_URL}/admin/products${editingId ? `/${editingId}` : ""}`, {
				method: editingId ? "PUT" : "POST",
				headers: { Authorization: `Bearer ${token}` },
				body: data,
			});
			const body = await response.json();
			if (response.status === 401) {
				localStorage.removeItem("bip_admin_token");
				window.location.href = "/admin/login";
				return;
			}
			if (!response.ok) throw new Error(body.message || "Unable to save product");
			resetForm();
			setNotice(editingId ? "Product updated." : "Product added.");
			await loadProducts(token);
		} catch (saveError) {
			setError(saveError instanceof Error ? saveError.message : "Unable to save product");
		} finally {
			setSaving(false);
		}
	}

	async function deleteProduct(product: Product) {
		if (!token) return;
		setDeletingId(product.id);
		setDeleteError("");
		setDeleteNotice("");
		try {
			const response = await fetch(`${API_URL}/admin/products/${product.id}`, {
				method: "DELETE",
				headers: { Authorization: `Bearer ${token}` },
			});
			const body = await response.json();
			if (response.status === 401) {
				localStorage.removeItem("bip_admin_token");
				window.location.href = "/admin/login";
				return;
			}
			if (!response.ok) throw new Error(body.message || "Unable to delete product");
			if (editingId === product.id) resetForm();
			setDeleteNotice(body.data.deactivated
				? `${product.name} has order history and was deactivated instead.`
				: `${product.name} was deleted.`);
			setProductToDelete(null);
			await loadProducts(token);
		} catch (deleteError) {
			setDeleteError(deleteError instanceof Error ? deleteError.message : "Unable to delete product");
		} finally {
			setDeletingId(null);
		}
	}

	return (
		<main className="admin-simple admin-products">
			<div className="admin-top">
				<h1>Shopping items</h1>
				<Link className="button outline" href="/admin">Dashboard</Link>
			</div>

			<section className="admin-product-editor">
				<h2>{editingId ? "Customize item" : "Add shopping item"}</h2>
				<form className="admin-product-form" onSubmit={saveProduct}>
					<label>Product name<input name="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength={2} /></label>
					<label>Price<input name="price" type="number" min="0.01" step="0.01" value={form.price || ""} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} required /></label>
					<label>Currency<input name="currency" value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })} required /></label>
					<label>Stock<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: Number(event.target.value) })} required /></label>
					<label className="wide">Short description<input name="shortDescription" value={form.shortDescription} onChange={(event) => setForm({ ...form, shortDescription: event.target.value })} required minLength={3} /></label>
					<label className="wide">Description (optional)<textarea name="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
					<label>Product image<input name="image" type="file" accept="image/*" onChange={(event) => {
						const selectedImage = event.target.files?.[0] || null;
						setImage(selectedImage);
						setImagePreview(selectedImage ? URL.createObjectURL(selectedImage) : null);
					}} required={!editingId} /></label>
					<label>Status<select value={String(form.isActive)} onChange={(event) => setForm({ ...form, isActive: event.target.value === "true" })}><option value="true">Active</option><option value="false">Inactive</option></select></label>
					{(imagePreview || form.image) && <div className="admin-product-preview"><img src={productImageUrl(imagePreview || form.image)} alt="Product preview" /></div>}
					{error && <p className="admin-form-message error">{error}</p>}
					{notice && <p className="admin-form-message success">{notice}</p>}
					<div className="admin-product-actions">
						<button className="button primary" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add item"}</button>
						{editingId && <button className="button outline" type="button" onClick={resetForm}>Cancel</button>}
					</div>
				</form>
			</section>

			<section className="admin-product-list">
				<h2>Items</h2>
				{deleteError && <p className="admin-form-message error" role="alert">{deleteError}</p>}
				{deleteNotice && <p className="admin-form-message success" role="status">{deleteNotice}</p>}
				{loading ? <p>Loading items...</p> : products.length === 0 ? <p>No items yet.</p> : (
					<div className="admin-table admin-product-table">
						<div><strong>Image</strong><strong>Product</strong><strong>Stock</strong><strong>Price</strong><strong>Status</strong><strong>Action</strong></div>
						{products.map((product) => <div key={product.id}>
							<img src={productImageUrl(product.image)} alt="" />
							<span>{product.name}</span>
							<span>{product.stock}</span>
							<span>{product.currency} {product.price}</span>
							<span>{product.isActive ? "Active" : "Inactive"}</span>
							<div className="admin-item-actions">
								<button type="button" onClick={() => startEditing(product)}>Edit</button>
								<button className="delete-button" type="button" onClick={() => { setDeleteError(""); setProductToDelete(product); }} disabled={deletingId !== null}>
									Delete
								</button>
							</div>
						</div>)}
					</div>
				)}
			</section>
			{productToDelete && (
				<div className="admin-dialog-backdrop" onMouseDown={(event) => {
					if (event.target === event.currentTarget && deletingId === null) setProductToDelete(null);
				}}>
					<section className="admin-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description">
						<h2 id="delete-dialog-title">Delete item?</h2>
						<p id="delete-dialog-description">
							Delete <strong>{productToDelete.name}</strong>? Items with order history will be deactivated to preserve past orders.
						</p>
						{deleteError && <p className="admin-form-message error" role="alert">{deleteError}</p>}
						<div className="admin-dialog-actions">
							<button type="button" className="dialog-cancel-button" onClick={() => setProductToDelete(null)} disabled={deletingId !== null}>Cancel</button>
							<button type="button" className="dialog-delete-button" onClick={() => void deleteProduct(productToDelete)} disabled={deletingId !== null}>
								{deletingId === productToDelete.id ? "Deleting..." : "Delete"}
							</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}
