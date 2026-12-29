package com.example.comidarapida;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.navigation.fragment.NavHostFragment;

public class ProductosFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_productos, container, false);

        v.findViewById(R.id.btnSiguiente).setOnClickListener(view -> {
            Bundle args = new Bundle();
            args.putInt("productoId", 1);//dato de prueba enviado

            NavHostFragment.findNavController(this)
                    .navigate(R.id.action_nav_productos_to_nav_pedido, args);
        });

        return v;
    }
}