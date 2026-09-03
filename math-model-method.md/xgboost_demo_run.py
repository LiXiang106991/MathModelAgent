# -*- coding: utf-8 -*-
"""
XGBoost 完整实战·Windows 本地可跑版 (改写自 xgboost_demo.py)
=================================================================
改写点：
  1) 输出路径改成本机项目内 reports/figures/xgboost_demo/（原 /mnt/agents/output 在 Windows 不存在）；
  2) 特征重要性统一用 gain 指标，并修正 DMatrix feature_names 缺失导致的映射错位；
  3) 增加基线对比（线性回归 / 随机森林），符合 XGBoost skill 的论文红线；
  4) 去掉 seaborn 依赖（本机未装），只用 matplotlib；
  5) 启动即检查 xgboost 是否已装：未装则提示一行安装命令并只跑“无 xgboost 也能跑”的基线预览。

一键安装（如提示 xgboost MISSING，先执行）：
    pip install xgboost
然后再次运行本文件即可跑完整版。

依赖：numpy pandas scikit-learn matplotlib （已装）；xgboost（可选，需安装）
"""
import os
import sys
import warnings

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")                     # 无显示环境也可保存图片
import matplotlib.pyplot as plt

warnings.filterwarnings("ignore")
plt.rcParams["figure.figsize"] = (10, 6)
plt.rcParams["figure.dpi"] = 100
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]
plt.rcParams["axes.unicode_minus"] = False

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

# 输出目录：项目内，非 /mnt
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "reports", "figures", "xgboost_demo")
os.makedirs(OUT, exist_ok=True)

# ---------- xgboost 是否安装 ----------
try:
    import xgboost as xgb
    HAS_XGB = True
except Exception:
    HAS_XGB = False

from sklearn.model_selection import train_test_split, GridSearchCV, KFold
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.metrics import (mean_squared_error, mean_absolute_error, r2_score,
                             accuracy_score, f1_score, confusion_matrix,
                             roc_auc_score, roc_curve)

RNG = 42


def _reg_metrics(y_true, y_pred):
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    return dict(rmse=rmse,
                mae=float(mean_absolute_error(y_true, y_pred)),
                r2=float(r2_score(y_true, y_pred)),
                mape=float(np.mean(np.abs((y_true - y_pred) / y_true)) * 100))


def _save(fig, name):
    p = os.path.join(OUT, name)
    fig.tight_layout()
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    print(f"    [图] 已保存: {p}")


# ============================================================
# 一、回归任务（模拟房价）
# ============================================================
def make_price_data(n=1000):
    np.random.seed(RNG)
    df = pd.DataFrame({
        "area": np.random.normal(100, 30, n).clip(30, 300),
        "floor": np.random.randint(1, 33, n),
        "age": np.random.randint(1, 31, n),
        "metro_dist": np.random.exponential(1000, n).clip(100, 5000),
        "school": np.random.binomial(1, 0.3, n),
    })
    df["price"] = (2.0 * df["area"] + 50 * df["school"]
                   + 0.5 * (30 - df["age"]) ** 2 + 20 * np.log1p(df["floor"])
                   - 0.01 * df["metro_dist"] + np.random.normal(0, 20, n)).clip(50, 1000)
    return df


def run_regression(with_xgb):
    print("\n" + "=" * 66)
    print("【回归】房价预测：XGBoost vs 线性回归 vs 随机森林（基线对比）")
    print("=" * 66)
    data = make_price_data()
    X = data.drop("price", axis=1)
    y = data["price"]
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=RNG)

    results = {}
    # 基线1：线性回归
    lr = LinearRegression().fit(Xtr, ytr)
    results["线性回归"] = _reg_metrics(yte, lr.predict(Xte))
    # 基线2：随机森林
    rf = RandomForestRegressor(n_estimators=200, random_state=RNG).fit(Xtr, ytr)
    results["随机森林"] = _reg_metrics(yte, rf.predict(Xte))

    if with_xgb:
        dtrain = xgb.DMatrix(Xtr, label=ytr, feature_names=list(X.columns))
        dtest = xgb.DMatrix(Xte, label=yte, feature_names=list(X.columns))
        params = dict(objective="reg:squarederror", eval_metric="rmse",
                      max_depth=6, learning_rate=0.1, subsample=0.8,
                      colsample_bytree=0.8, reg_lambda=1, seed=RNG)
        bst = xgb.train(params, dtrain, num_boost_round=500,
                        evals=[(dtrain, "train"), (dtest, "test")],
                        early_stopping_rounds=50, verbose_eval=False)
        yp = bst.predict(dtest, iteration_range=(0, bst.best_iteration + 1))
        results["XGBoost"] = _reg_metrics(yte, yp)

        # 特征重要性（gain）
        fig, ax = plt.subplots(figsize=(8, 5))
        xgb.plot_importance(bst, importance_type="gain", ax=ax,
                            title="Feature Importance (gain)",
                            xlabel="Gain", height=0.6)
        _save(fig, "reg_importance_gain.png")

        # 预测 vs 真值
        fig, ax = plt.subplots(figsize=(7, 5))
        ax.scatter(yte, yp, alpha=0.5, s=12)
        lo, hi = yte.min(), yte.max()
        ax.plot([lo, hi], [lo, hi], "r--", lw=2, label="Perfect")
        ax.set_xlabel("True Price"); ax.set_ylabel("Predicted Price")
        ax.set_title(f"XGBoost 预测 R²={results['XGBoost']['r2']:.3f}")
        ax.legend(); ax.grid(alpha=0.3)
        _save(fig, "reg_pred_vs_true.png")
    else:
        results["XGBoost"] = "[未安装 xgboost，装后运行可得]"

    print("\n指标对比（测试集）：")
    print(f"{'模型':<10}{'RMSE':>9}{'MAE':>9}{'R²':>9}{'MAPE%':>9}")
    for name, m in results.items():
        if isinstance(m, str):
            print(f"{name:<10}{m}")
        else:
            print(f"{name:<10}{m['rmse']:>9.3f}{m['mae']:>9.3f}{m['r2']:>9.4f}{m['mape']:>9.2f}")
    return results


# ============================================================
# 二、二分类任务（模拟信用违约）
# ============================================================
def make_credit_data(n=2000):
    from sklearn.datasets import make_classification
    X, y = make_classification(n_samples=n, n_features=8, n_informative=5,
                               n_redundant=2, n_classes=2, weights=[0.85, 0.15],
                               flip_y=0.1, random_state=RNG)
    cols = ["income", "debt_ratio", "credit_history", "employment_years",
            "num_accounts", "age", "education", "region_risk"]
    return pd.DataFrame(X, columns=cols), pd.Series(y, name="default")


def run_classification(with_xgb):
    print("\n" + "=" * 66)
    print("【分类】信用违约：XGBoost vs 逻辑回归 vs 随机森林（基线对比）")
    print("=" * 66)
    X, y = make_credit_data()
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=RNG,
                                          stratify=y)
    scale_pos_weight = len(ytr[ytr == 0]) / len(ytr[ytr == 1])

    def _clf_metrics(y_prob, y_true):
        auc = roc_auc_score(y_true, y_prob)
        y_pred = (y_prob > 0.5).astype(int)
        return dict(auc=auc, acc=accuracy_score(y_true, y_pred),
                    f1=f1_score(y_true, y_pred))

    res = {}
    lr = LogisticRegression(max_iter=3000, class_weight="balanced").fit(Xtr, ytr)
    res["逻辑回归"] = _clf_metrics(lr.predict_proba(Xte)[:, 1], yte)
    rf = RandomForestClassifier(n_estimators=200, random_state=RNG,
                                class_weight="balanced").fit(Xtr, ytr)
    res["随机森林"] = _clf_metrics(rf.predict_proba(Xte)[:, 1], yte)

    if with_xgb:
        dtrain = xgb.DMatrix(Xtr, label=ytr, feature_names=list(X.columns))
        dtest = xgb.DMatrix(Xte, label=yte, feature_names=list(X.columns))
        params = dict(objective="binary:logistic", eval_metric="auc",
                      max_depth=5, learning_rate=0.1, subsample=0.8,
                      colsample_bytree=0.8, reg_lambda=1,
                      scale_pos_weight=scale_pos_weight, seed=RNG)
        bst = xgb.train(params, dtrain, num_boost_round=300,
                        evals=[(dtrain, "train"), (dtest, "test")],
                        early_stopping_rounds=30, verbose_eval=False)
        y_prob = bst.predict(dtest)          # binary:logistic 输出即概率
        res["XGBoost"] = _clf_metrics(y_prob, yte)

        # ROC
        fpr, tpr, _ = roc_curve(yte, y_prob)
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))
        axes[0].plot(fpr, tpr, "b-", lw=2, label=f"XGBoost AUC={res['XGBoost']['auc']:.3f}")
        axes[0].plot([0, 1], [0, 1], "k--")
        axes[0].set_xlabel("FPR"); axes[0].set_ylabel("TPR")
        axes[0].set_title("ROC Curve"); axes[0].legend(); axes[0].grid(alpha=0.3)
        # 混淆矩阵（matplotlib 手绘，无需 seaborn）
        cm = confusion_matrix(yte, (y_prob > 0.5).astype(int))
        im = axes[1].imshow(cm, cmap="Blues")
        for r in range(2):
            for c in range(2):
                axes[1].text(c, r, cm[r, c], ha="center", va="center", fontsize=14)
        axes[1].set_xticks([0, 1]); axes[1].set_yticks([0, 1])
        axes[1].set_xticklabels(["Normal", "Default"])
        axes[1].set_yticklabels(["Normal", "Default"])
        axes[1].set_title("Confusion Matrix (XGBoost)")
        _save(fig, "clf_roc_cm.png")

        # 特征重要性：gain，且特征名对齐（DMatrix 已带 feature_names）
        imp = bst.get_score(importance_type="gain")
        fig, ax = plt.subplots(figsize=(8, 5))
        order = sorted(imp.items(), key=lambda kv: kv[1])
        ax.barh([k for k, _ in order], [v for _, v in order], color="#4c72b0")
        ax.set_xlabel("Gain"); ax.set_title("Feature Importance (gain)")
        ax.grid(alpha=0.3, axis="x")
        _save(fig, "clf_importance_gain.png")
    else:
        res["XGBoost"] = "[未安装 xgboost，装后运行可得]"

    print("\n指标对比（测试集）：")
    print(f"{'模型':<10}{'AUC':>9}{'Accuracy':>11}{'F1':>8}")
    for name, m in res.items():
        if isinstance(m, str):
            print(f"{name:<10}{m}")
        else:
            print(f"{name:<10}{m['auc']:>9.4f}{m['acc']:>11.4f}{m['f1']:>8.4f}")
    return res


# ============================================================
# 三、交叉验证（sklearn 风格，XGB 用 XGBRegressor 封装）
# ============================================================
def run_cv(with_xgb):
    print("\n" + "=" * 66)
    print("【交叉验证】5 折 CV（随机森林 + XGBoost，R² 对比）")
    print("=" * 66)
    data = make_price_data()
    X = data.drop("price", axis=1).values
    y = data["price"].values
    kf = KFold(n_splits=5, shuffle=True, random_state=RNG)

    def cv_r2(model_factory):
        r2s = []
        for tr, va in kf.split(X):
            m = model_factory().fit(X[tr], y[tr])
            r2s.append(r2_score(y[va], m.predict(X[va])))
        return np.mean(r2s), np.std(r2s)

    rf_mean, rf_sd = cv_r2(lambda: RandomForestRegressor(n_estimators=200, random_state=RNG))
    print(f"  随机森林: R² = {rf_mean:.4f} ± {rf_sd:.4f}")
    if with_xgb:
        xb_mean, xb_sd = cv_r2(lambda: xgb.XGBRegressor(
            max_depth=4, learning_rate=0.1, n_estimators=150,
            objective="reg:squarederror", random_state=RNG))
        print(f"  XGBoost:  R² = {xb_mean:.4f} ± {xb_sd:.4f}")


# ============================================================
# 主程序
# ============================================================
if __name__ == "__main__":
    print("🚀 XGBoost 实战（Windows 本地可跑版）启动")
    print("=" * 66)
    if not HAS_XGB:
        print("\n❌ 检测到 xgboost 未安装。")
        print("   一键安装（任选其一）：")
        print("      pip install xgboost")
        print("      python -m pip install xgboost")
        print("\n   安装完成后重新运行本文件即可跑 XGBoost 完整版。")
        print("   （下面先用已装的 sklearn 跑基线预览，验证脚本本身可用）\n")
    else:
        print(f"✅ xgboost 已安装（版本见下文）")
        print(f"   xgboost 版本: {xgb.__version__}")

    run_regression(with_xgb=HAS_XGB)
    run_classification(with_xgb=HAS_XGB)
    run_cv(with_xgb=HAS_XGB)

    print("\n" + "=" * 66)
    if HAS_XGB:
        print("✅ 完整演示完成；图片输出目录：")
    else:
        print("ℹ️  基线预览完成（未装 xgboost，未跑 XGB 部分）；图片输出目录：")
    print("   " + OUT)
    print("=" * 66)
